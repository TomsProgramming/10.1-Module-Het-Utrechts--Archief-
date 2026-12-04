<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;
use PDO;

/**
 * Maakt een SQL-export van de MySQL-database zonder extra programma's (zoals mysqldump).
 * Werkt met de databasegebruiker van de app, die alleen mag lezen en schrijven.
 */
class DatabaseDumper
{
    /** Tabellen zonder blijvende inhoud. */
    private const SKIP_DATA = ['cache', 'cache_locks', 'sessions', 'jobs', 'job_batches', 'failed_jobs'];

    public function dump(?string $connection = null): string
    {
        $db = DB::connection($connection);
        $pdo = $db->getPdo();

        $tables = collect($db->select('SHOW FULL TABLES'))
            ->map(fn (object $row) => array_values((array) $row))
            ->filter(fn (array $row) => ($row[1] ?? 'BASE TABLE') === 'BASE TABLE')
            ->map(fn (array $row) => (string) $row[0])
            ->values();

        $sql = [
            '-- Back-up van '.config('app.name').' ('.now()->toDateTimeString().')',
            'SET NAMES utf8mb4;',
            'SET FOREIGN_KEY_CHECKS=0;',
            '',
        ];

        foreach ($tables as $table) {
            $create = (array) $db->selectOne("SHOW CREATE TABLE `{$table}`");
            $sql[] = "DROP TABLE IF EXISTS `{$table}`;";
            $sql[] = array_values($create)[1].';';
            $sql[] = '';

            if (in_array($table, self::SKIP_DATA, true)) {
                continue;
            }

            foreach ($db->table($table)->cursor() as $row) {
                $values = array_map(fn ($value) => $value === null ? 'NULL' : $pdo->quote((string) $value, PDO::PARAM_STR), (array) $row);
                $columns = implode('`, `', array_keys((array) $row));
                $sql[] = "INSERT INTO `{$table}` (`{$columns}`) VALUES (".implode(', ', $values).');';
            }

            $sql[] = '';
        }

        $sql[] = 'SET FOREIGN_KEY_CHECKS=1;';

        return implode("\n", $sql)."\n";
    }
}

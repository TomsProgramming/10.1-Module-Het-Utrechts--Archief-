<?php

namespace App\Console\Commands;

use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use ZipArchive;

/**
 * Zet een back-up terug: eerst de database, daarna de uploads.
 * Gebruikt de beheerdersverbinding (mysql_migrate), want tabellen worden opnieuw aangemaakt.
 */
#[Signature('oudegracht:herstel {bestand? : Naam van de back-up in storage/app/backups (standaard de nieuwste)} {--force : Niet om bevestiging vragen}')]
#[Description('Zet een back-up van de database en de uploads terug')]
class Restore extends Command
{
    public function handle(): int
    {
        $directory = storage_path('app/backups');
        $name = $this->argument('bestand') ?: collect(File::glob($directory.'/oudegracht-*.zip'))->sortDesc()->map(fn ($path) => basename($path))->first();

        if (! $name || basename((string) $name) !== $name || ! File::exists($directory.'/'.$name)) {
            $this->components->error('Back-up niet gevonden in storage/app/backups.');

            return self::FAILURE;
        }

        if (! $this->option('force') && ! $this->confirm("De huidige inhoud wordt vervangen door {$name}. Doorgaan?")) {
            return self::FAILURE;
        }

        $zip = new ZipArchive;

        if ($zip->open($directory.'/'.$name) !== true) {
            $this->components->error('Dit zip-bestand kan niet worden geopend.');

            return self::FAILURE;
        }

        $sql = $zip->getFromName('database.sql');

        if ($sql === false) {
            $this->components->error('In deze back-up zit geen database.sql.');

            return self::FAILURE;
        }

        $connection = config('database.default') === 'mysql' ? 'mysql_migrate' : null;
        // De SQL komt uit een eigen back-up (oudegracht:backup); alleen een beheerder op de server kan dit starten.
        DB::connection($connection)->unprepared($sql); // @phpstan-ignore argument.type
        $this->components->info('Database teruggezet.');

        $disk = Storage::disk('public');
        $files = 0;

        for ($index = 0; $index < $zip->numFiles; $index++) {
            $entry = (string) $zip->getNameIndex($index);

            // Alleen bestanden onder uploads/, zonder "../" (bescherming tegen zip slip).
            if (! str_starts_with($entry, 'uploads/') || str_ends_with($entry, '/') || str_contains($entry, '..')) {
                continue;
            }

            $disk->put(substr($entry, strlen('uploads/')), (string) $zip->getFromIndex($index));
            $files++;
        }

        $zip->close();

        $this->call('cache:clear');
        $this->components->info("{$files} uploads teruggezet.");

        return self::SUCCESS;
    }
}

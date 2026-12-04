<?php

namespace App\Console\Commands;

use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Throwable;

/**
 * Wacht bij het starten van de container tot MySQL klaar is.
 */
#[Signature('oudegracht:wacht-op-database {--seconden=90 : Maximaal zo lang wachten}')]
#[Description('Wacht tot de database bereikbaar is')]
class WaitForDatabase extends Command
{
    public function handle(): int
    {
        $deadline = time() + (int) $this->option('seconden');

        do {
            try {
                DB::connection()->getPdo();
                $this->components->info('Database is bereikbaar.');

                return self::SUCCESS;
            } catch (Throwable $exception) {
                $this->components->warn('Database nog niet bereikbaar, opnieuw proberen...');
                DB::purge();
                sleep(2);
            }
        } while (time() < $deadline);

        $this->components->error('De database is niet bereikbaar. Controleer de instellingen in .env.');

        return self::FAILURE;
    }
}

<?php

namespace App\Console\Commands;

use App\Services\DatabaseDumper;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use RuntimeException;
use ZipArchive;

/**
 * Back-up van de database en de uploads in één zip-bestand (technisch ontwerp 6.3).
 * De scheduler voert dit elke nacht uit. De video staat er niet in: die is groot
 * en Het Utrechts Archief heeft het origineel zelf.
 */
#[Signature('oudegracht:backup {--met-video : Neem ook de video op}')]
#[Description('Maakt een back-up van de database en de uploads')]
class Backup extends Command
{
    public function handle(DatabaseDumper $dumper): int
    {
        $directory = storage_path('app/backups');
        File::ensureDirectoryExists($directory);

        $path = $directory.'/oudegracht-'.now()->format('Y-m-d-His').'.zip';

        $zip = new ZipArchive;

        if ($zip->open($path, ZipArchive::CREATE | ZipArchive::OVERWRITE) !== true) {
            throw new RuntimeException("Kan {$path} niet aanmaken.");
        }

        $zip->addFromString('database.sql', $dumper->dump());

        $disk = Storage::disk('public');
        $files = 0;

        foreach ($disk->allFiles() as $file) {
            if (str_starts_with($file, '.') || (! $this->option('met-video') && str_starts_with($file, 'video/'))) {
                continue;
            }

            $zip->addFile($disk->path($file), 'uploads/'.$file);
            $files++;
        }

        $zip->close();

        $this->components->info(sprintf('Back-up gemaakt: %s (%d bestanden, %s).', basename($path), $files, $this->size((int) filesize($path))));

        $this->prune($directory);

        return self::SUCCESS;
    }

    /**
     * Alleen de nieuwste back-ups bewaren.
     */
    private function prune(string $directory): void
    {
        $keep = (int) config('oudegracht.backups_keep');

        collect(File::glob($directory.'/oudegracht-*.zip'))
            ->sortDesc()
            ->slice($keep)
            ->each(function (string $old): void {
                File::delete($old);
                $this->components->info('Oude back-up verwijderd: '.basename($old));
            });
    }

    private function size(int $bytes): string
    {
        return $bytes > 1_048_576
            ? round($bytes / 1_048_576, 1).' MB'
            : round($bytes / 1024).' kB';
    }
}

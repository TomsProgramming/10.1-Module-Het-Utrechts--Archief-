<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Intervention\Image\Drivers\Gd\Driver as GdDriver;
use Intervention\Image\Format;
use Intervention\Image\ImageManager;

/**
 * Zet een geüpload archiefbeeld om naar WebP: één groot beeld voor de lightbox
 * en één klein beeld voor de miniaturen (technisch ontwerp 5.3).
 * Door opnieuw te coderen verdwijnt ook eventuele verborgen inhoud uit het bestand.
 */
class ImageService
{
    public const LARGE_WIDTH = 2560;

    public const THUMB_WIDTH = 480;

    /**
     * @return array{path: string, thumb_path: string, width: int, height: int}
     */
    public function store(UploadedFile $file, string $directory = 'locaties'): array
    {
        $manager = ImageManager::usingDriver(GdDriver::class);
        $name = Str::uuid()->toString();

        $large = $manager->decodePath($file->getRealPath())->orient()->scaleDown(width: self::LARGE_WIDTH);
        $width = $large->width();
        $height = $large->height();

        $path = "{$directory}/{$name}.webp";
        Storage::disk('public')->put($path, $large->encodeUsingFormat(Format::WEBP, quality: 82)->toString());

        $thumb = $manager->decodePath($file->getRealPath())->orient()->scaleDown(width: self::THUMB_WIDTH);
        $thumbPath = "{$directory}/{$name}-klein.webp";
        Storage::disk('public')->put($thumbPath, $thumb->encodeUsingFormat(Format::WEBP, quality: 78)->toString());

        return [
            'path' => $path,
            'thumb_path' => $thumbPath,
            'width' => $width,
            'height' => $height,
        ];
    }

    /**
     * Eén afbeelding (logo, historische kaart, poster) als WebP opslaan.
     */
    public function storeSingle(UploadedFile $file, string $directory, int $maxWidth = self::LARGE_WIDTH): string
    {
        $image = ImageManager::usingDriver(GdDriver::class)
            ->decodePath($file->getRealPath())
            ->orient()
            ->scaleDown(width: $maxWidth);

        $path = "{$directory}/".Str::uuid()->toString().'.webp';
        Storage::disk('public')->put($path, $image->encodeUsingFormat(Format::WEBP, quality: 85)->toString());

        return $path;
    }
}

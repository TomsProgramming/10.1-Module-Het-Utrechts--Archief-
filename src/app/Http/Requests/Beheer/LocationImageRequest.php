<?php

namespace App\Http\Requests\Beheer;

use App\Models\Location;
use App\Models\LocationImage;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\File;

/**
 * Archiefbeeld: bestand (alleen bij uploaden) en verplichte alt-tekst (WCAG 1.1.1).
 */
class LocationImageRequest extends FormRequest
{
    public function authorize(): bool
    {
        $image = $this->route('image');
        $location = $image instanceof LocationImage ? $image->location : $this->route('location');

        return $location instanceof Location && $this->user()->can('update', $location);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $creating = $this->isMethod('post');

        return [
            // Gecontroleerd op de inhoud (mimetypes) én de extensie, met een maximale grootte.
            'file' => $creating
                ? [
                    'required',
                    File::types(['jpg', 'jpeg', 'png', 'webp'])->max(config('oudegracht.uploads.image')),
                    'mimetypes:image/jpeg,image/png,image/webp',
                    'extensions:jpg,jpeg,png,webp',
                    'dimensions:min_width=300,min_height=200,max_width=12000,max_height=12000',
                ]
                : ['prohibited'],
            'alt' => ['required', 'string', 'min:5', 'max:255'],
            'caption' => ['nullable', 'string', 'max:500'],
            'source_url' => ['nullable', 'url:https,http', 'max:500'],
            'catalog_number' => ['nullable', 'string', 'max:60'],
            'maker' => ['nullable', 'string', 'max:120'],
            'dating' => ['nullable', 'string', 'max:60'],
            'license' => ['nullable', 'string', 'max:120'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'file.required' => 'Kies een afbeelding om te uploaden.',
            'file.mimetypes' => 'Dit bestand is geen JPG-, PNG- of WebP-afbeelding.',
            'file.extensions' => 'Alleen JPG, PNG en WebP zijn toegestaan.',
            'file.mimes' => 'Alleen JPG, PNG en WebP zijn toegestaan.',
            'file.max' => 'De afbeelding is te groot. Het maximum is 20 MB.',
            'file.dimensions' => 'De afbeelding is te klein. Gebruik een beeld van minimaal 300 × 200 pixels.',
            'alt.required' => 'Beschrijf wat er op het beeld te zien is (alt-tekst). Dat is nodig voor bezoekers die het beeld niet kunnen zien.',
            'alt.min' => 'Maak de alt-tekst wat uitgebreider: beschrijf kort wat er op het beeld te zien is.',
            'source_url.url' => 'Vul een volledige link in, beginnend met https://.',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'file' => 'afbeelding',
            'alt' => 'alt-tekst',
            'caption' => 'bijschrift',
            'source_url' => 'link naar de beeldbank',
            'catalog_number' => 'catalogusnummer',
            'maker' => 'maker',
            'dating' => 'datering',
            'license' => 'licentie',
        ];
    }
}

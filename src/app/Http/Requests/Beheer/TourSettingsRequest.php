<?php

namespace App\Http\Requests\Beheer;

use App\Enums\MapType;
use App\Models\Tour;
use Closure;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\UploadedFile;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\File;

/**
 * Instellingen van de webapp (alleen admin): teksten, video, ondertitels, kaart en idle-tijd.
 */
class TourSettingsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('update', Tour::current());
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'sound_default_on' => $this->boolean('sound_default_on'),
            'ambient_water' => $this->boolean('ambient_water'),
            'video_url' => $this->filled('video_url') ? trim((string) $this->video_url) : null,
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $uploads = config('oudegracht.uploads');
        $bounds = config('oudegracht.bounds');
        $historic = Rule::requiredIf(fn () => $this->input('map_type') === MapType::Historisch->value);

        return [
            'title' => ['required', 'string', 'max:120'],
            'intro_title' => ['required', 'string', 'max:120'],
            'intro_text' => ['required', 'string', 'max:1500'],
            'colofon_text' => ['required', 'string', 'max:3000'],

            'video' => ['nullable', File::default()->max($uploads['video']), 'mimetypes:video/mp4', 'extensions:mp4'],
            'video_url' => ['nullable', 'url:https', 'max:500'],
            'video_duration' => ['required', 'numeric', 'min:10', 'max:7200'],
            'poster' => ['nullable', File::image()->types(['jpg', 'jpeg', 'png', 'webp'])->max($uploads['image']), 'extensions:jpg,jpeg,png,webp'],
            'subtitles' => ['nullable', File::default()->max($uploads['subtitles']), 'mimetypes:text/vtt,text/plain', 'extensions:vtt', $this->webVtt()],
            'logo' => ['nullable', File::image()->types(['png', 'webp', 'jpg', 'jpeg'])->max($uploads['logo']), 'extensions:png,webp,jpg,jpeg'],

            'map_type' => ['required', Rule::enum(MapType::class)],
            'historic_map' => ['nullable', File::image()->types(['jpg', 'jpeg', 'png', 'webp'])->max($uploads['historic_map']), 'extensions:jpg,jpeg,png,webp'],
            'historic_map_bounds' => [$historic, 'nullable', 'array'],
            'historic_map_bounds.south' => [$historic, 'nullable', 'numeric', 'between:'.($bounds['lat'][0] - 0.05).','.($bounds['lat'][1] + 0.05)],
            'historic_map_bounds.west' => [$historic, 'nullable', 'numeric', 'between:'.($bounds['lng'][0] - 0.05).','.($bounds['lng'][1] + 0.05)],
            'historic_map_bounds.north' => [$historic, 'nullable', 'numeric', 'gt:historic_map_bounds.south', 'between:'.($bounds['lat'][0] - 0.05).','.($bounds['lat'][1] + 0.05)],
            'historic_map_bounds.east' => [$historic, 'nullable', 'numeric', 'gt:historic_map_bounds.west', 'between:'.($bounds['lng'][0] - 0.05).','.($bounds['lng'][1] + 0.05)],

            'idle_timeout' => ['required', 'integer', 'min:30', 'max:600'],
            'sound_default_on' => ['boolean'],
            'ambient_water' => ['boolean'],
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            $tour = Tour::current();

            if ($this->input('map_type') === MapType::Historisch->value && ! $this->hasFile('historic_map') && ! $tour->historic_map_path) {
                $validator->errors()->add('historic_map', 'Upload eerst een historische kaart, of kies de huidige kaart.');
            }
        });
    }

    /**
     * Een ondertitelbestand moet echt WebVTT zijn (begint met "WEBVTT").
     */
    private function webVtt(): Closure
    {
        return function (string $attribute, mixed $value, Closure $fail): void {
            if (! $value instanceof UploadedFile) {
                return;
            }

            $start = (string) file_get_contents($value->getRealPath(), length: 16);
            $start = preg_replace('/^\xEF\xBB\xBF/', '', $start);

            if (! str_starts_with((string) $start, 'WEBVTT')) {
                $fail('Dit is geen geldig WebVTT-bestand. Het bestand moet beginnen met “WEBVTT”.');
            }
        };
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'video.mimetypes' => 'De video moet een MP4-bestand zijn (H.264).',
            'video.extensions' => 'De video moet een MP4-bestand zijn (H.264).',
            'video.max' => 'De video is te groot. Het maximum is 1 GB.',
            'video_url.url' => 'Vul een volledige, beveiligde link in die begint met https://.',
            'subtitles.extensions' => 'Ondertitels moeten een .vtt-bestand (WebVTT) zijn.',
            'subtitles.mimetypes' => 'Ondertitels moeten een .vtt-bestand (WebVTT) zijn.',
            'historic_map_bounds.*.required' => 'Vul bij een historische kaart alle vier de hoekcoördinaten in.',
            'historic_map_bounds.north.gt' => 'De noordgrens moet groter zijn dan de zuidgrens.',
            'historic_map_bounds.east.gt' => 'De oostgrens moet groter zijn dan de westgrens.',
            'idle_timeout.min' => 'Kies minimaal 30 seconden, anders springt de app terug terwijl iemand nog kijkt.',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'title' => 'titel',
            'intro_title' => 'titel van de introductie',
            'intro_text' => 'introductietekst',
            'colofon_text' => 'colofontekst',
            'video' => 'video',
            'video_url' => 'videolink',
            'video_duration' => 'lengte van de film',
            'poster' => 'posterafbeelding',
            'subtitles' => 'ondertitels',
            'logo' => 'logo',
            'map_type' => 'kaarttype',
            'historic_map' => 'historische kaart',
            'historic_map_bounds.south' => 'zuidgrens',
            'historic_map_bounds.west' => 'westgrens',
            'historic_map_bounds.north' => 'noordgrens',
            'historic_map_bounds.east' => 'oostgrens',
            'idle_timeout' => 'tijd tot terug naar het begin',
        ];
    }
}

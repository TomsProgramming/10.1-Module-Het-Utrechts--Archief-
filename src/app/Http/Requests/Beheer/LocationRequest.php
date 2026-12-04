<?php

namespace App\Http\Requests\Beheer;

use App\Enums\LocationKind;
use App\Models\Location;
use App\Models\Tour;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Regels voor een locatie (technisch ontwerp 4.3 en 6.2).
 */
class LocationRequest extends FormRequest
{
    public function authorize(): bool
    {
        $location = $this->route('location');

        return $location instanceof Location
            ? $this->user()->can('update', $location)
            : $this->user()->can('create', Location::class);
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'code' => is_string($this->code) ? strtolower(trim($this->code)) : $this->code,
            'needs_review' => $this->boolean('needs_review'),
            'is_published' => $this->boolean('is_published'),
            'sound_id' => $this->filled('sound_id') ? $this->sound_id : null,
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $tour = Tour::current();
        $duration = $tour->video_duration;
        $bounds = config('oudegracht.bounds');
        $location = $this->route('location');

        return [
            'code' => [
                'required', 'string', 'max:10', 'regex:/^[0-9]{1,3}[a-z]?$/',
                Rule::unique('locations', 'code')
                    ->where('tour_id', $tour->id)
                    ->whereNull('deleted_at')
                    ->ignore($location instanceof Location ? $location->id : null),
            ],
            'name' => ['required', 'string', 'max:120'],
            'kind' => ['required', Rule::enum(LocationKind::class)],
            'text' => ['nullable', 'string', 'max:3000'],
            'scene_description' => ['nullable', 'string', 'max:500'],
            'needs_review' => ['boolean'],
            'start_time' => ['required', 'numeric', 'min:0', 'max:'.$duration],
            'end_time' => ['required', 'numeric', 'gt:start_time', 'max:'.$duration],
            'lat' => ['required', 'numeric', 'between:'.$bounds['lat'][0].','.$bounds['lat'][1]],
            'lng' => ['required', 'numeric', 'between:'.$bounds['lng'][0].','.$bounds['lng'][1]],
            'sound_id' => ['nullable', 'integer', Rule::exists('sounds', 'id')],
            'is_published' => ['boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'code.regex' => 'Gebruik een nummer, eventueel met één letter erachter, zoals 2 of 2a.',
            'code.unique' => 'Er is al een locatie met deze code. Kies een andere code.',
            'end_time.gt' => 'De eindtijd moet later zijn dan de starttijd.',
            'start_time.max' => 'De starttijd moet binnen de film vallen (maximaal :max seconden).',
            'end_time.max' => 'De eindtijd moet binnen de film vallen (maximaal :max seconden).',
            'lat.between' => 'Deze plek ligt buiten het centrum van Utrecht. Kies een plek op de kaart.',
            'lng.between' => 'Deze plek ligt buiten het centrum van Utrecht. Kies een plek op de kaart.',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'code' => 'code',
            'name' => 'naam',
            'kind' => 'soort',
            'text' => 'tekst',
            'scene_description' => 'beschrijving van de film',
            'start_time' => 'starttijd',
            'end_time' => 'eindtijd',
            'lat' => 'breedtegraad',
            'lng' => 'lengtegraad',
            'sound_id' => 'geluid',
        ];
    }
}

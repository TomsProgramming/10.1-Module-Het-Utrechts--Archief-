<?php

namespace App\Http\Controllers\Beheer;

use App\Http\Controllers\Controller;
use App\Models\Sound;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rules\File;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Geluidsfragmenten (geen muziek) die bij een locatie kunnen horen (technisch ontwerp 7.5).
 */
class SoundController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('beheer/geluiden', [
            'sounds' => Sound::query()
                ->withCount('locations')
                ->orderBy('name')
                ->get()
                ->map(fn (Sound $sound) => [
                    'id' => $sound->id,
                    'name' => $sound->name,
                    'url' => $sound->url(),
                    'volume' => $sound->volume,
                    'loop' => $sound->loop,
                    'credit' => $sound->credit,
                    'locationsCount' => $sound->locations_count,
                ]),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'file' => [
                'required',
                File::default()->max(config('oudegracht.uploads.sound')),
                'mimetypes:audio/mpeg,audio/mp3,audio/ogg,application/ogg,audio/opus,audio/vorbis',
                'extensions:mp3,ogg,oga',
            ],
            ...$this->fieldRules(),
        ], $this->messages(), $this->attributes());

        $path = $request->file('file')->store('geluiden', 'public');

        Sound::create([
            ...Arr::except($validated, 'file'),
            'path' => $path,
            'loop' => $request->boolean('loop'),
        ]);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Geluid toegevoegd. Kies het nu bij een locatie.']);

        return back();
    }

    public function update(Request $request, Sound $sound): RedirectResponse
    {
        $validated = $request->validate($this->fieldRules(), $this->messages(), $this->attributes());

        $sound->update([...$validated, 'loop' => $request->boolean('loop')]);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Geluid opgeslagen.']);

        return back();
    }

    public function destroy(Sound $sound): RedirectResponse
    {
        Storage::disk('public')->delete($sound->path);
        $sound->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => "Geluid ‘{$sound->name}’ verwijderd."]);

        return back();
    }

    /**
     * @return array<string, mixed>
     */
    private function fieldRules(): array
    {
        return [
            'name' => ['required', 'string', 'max:120'],
            'volume' => ['required', 'integer', 'min:0', 'max:100'],
            'loop' => ['boolean'],
            'credit' => ['nullable', 'string', 'max:255'],
        ];
    }

    /**
     * @return array<string, string>
     */
    private function messages(): array
    {
        return [
            'file.required' => 'Kies een geluidsbestand (MP3 of OGG).',
            'file.mimetypes' => 'Dit bestand is geen MP3- of OGG-geluid.',
            'file.extensions' => 'Alleen MP3 en OGG zijn toegestaan.',
            'file.max' => 'Het geluid is te groot. Het maximum is 10 MB.',
        ];
    }

    /**
     * @return array<string, string>
     */
    private function attributes(): array
    {
        return [
            'file' => 'geluidsbestand',
            'name' => 'naam',
            'volume' => 'volume',
            'credit' => 'bronvermelding',
        ];
    }
}

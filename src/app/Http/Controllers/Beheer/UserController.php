<?php

namespace App\Http\Controllers\Beheer;

use App\Enums\Role;
use App\Http\Controllers\Controller;
use App\Http\Requests\Beheer\UserRequest;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Gebruikers (alleen admin): accounts aanmaken, een rol kiezen en deactiveren.
 */
class UserController extends Controller
{
    public function index(): Response
    {
        Gate::authorize('viewAny', User::class);

        return Inertia::render('beheer/gebruikers/index', [
            'users' => User::query()
                ->orderByDesc('is_active')
                ->orderBy('name')
                ->get()
                ->map(fn (User $user) => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role->value,
                    'roleLabel' => $user->role->label(),
                    'is_active' => $user->is_active,
                    'createdAt' => $user->created_at?->toIso8601String(),
                ]),
        ]);
    }

    public function create(): Response
    {
        Gate::authorize('create', User::class);

        return Inertia::render('beheer/gebruikers/form', [
            'user' => null,
            ...$this->formProps(),
        ]);
    }

    public function store(UserRequest $request): RedirectResponse
    {
        $user = User::create($request->validated());
        $user->forceFill(['email_verified_at' => now()])->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => "Account voor {$user->name} aangemaakt. Geef het wachtwoord persoonlijk door."]);

        return to_route('beheer.gebruikers.index');
    }

    public function edit(User $user): Response
    {
        Gate::authorize('update', $user);

        return Inertia::render('beheer/gebruikers/form', [
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role->value,
                'is_active' => $user->is_active,
                'isSelf' => $user->is(request()->user()),
            ],
            ...$this->formProps(),
        ]);
    }

    public function update(UserRequest $request, User $user): RedirectResponse
    {
        $data = $request->validated();

        if (blank($data['password'] ?? null)) {
            unset($data['password']);
        }

        $user->update($data);

        Inertia::flash('toast', ['type' => 'success', 'message' => $user->is_active
            ? "Account van {$user->name} opgeslagen."
            : "Account van {$user->name} is gedeactiveerd en kan niet meer inloggen."]);

        return to_route('beheer.gebruikers.index');
    }

    /**
     * @return array<string, mixed>
     */
    private function formProps(): array
    {
        return [
            'roles' => collect(Role::cases())->map(fn (Role $role) => [
                'value' => $role->value,
                'label' => $role->label(),
                'description' => $role === Role::Admin
                    ? 'Beheert alles, ook gebruikers en instellingen.'
                    : 'Beheert locaties, afbeeldingen, de route en geluiden.',
            ]),
            'passwordRules' => Password::defaults()->toPasswordRulesString(),
        ];
    }
}

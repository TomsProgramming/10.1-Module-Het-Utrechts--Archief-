<?php

use App\Enums\Role;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

beforeEach(fn () => tour());

it('laat een beheerder een redacteur aanmaken die kan inloggen', function () {
    $this->actingAs(admin())
        ->post(route('beheer.gebruikers.store'), [
            'name' => 'Sanne de Vries',
            'email' => 'Sanne@Example.nl',
            'role' => 'redacteur',
            'is_active' => true,
            'password' => 'een-lang-wachtwoord',
            'password_confirmation' => 'een-lang-wachtwoord',
        ])
        ->assertSessionHasNoErrors();

    $user = User::where('email', 'sanne@example.nl')->firstOrFail();
    expect($user->role)->toBe(Role::Redacteur)
        ->and(Hash::check('een-lang-wachtwoord', $user->password))->toBeTrue();
});

it('eist een wachtwoord van minimaal 12 tekens', function () {
    $this->actingAs(admin())
        ->post(route('beheer.gebruikers.store'), [
            'name' => 'Kort',
            'email' => 'kort@example.nl',
            'role' => 'redacteur',
            'password' => 'kort',
            'password_confirmation' => 'kort',
        ])
        ->assertSessionHasErrors('password');
});

it('houdt het wachtwoord als het veld leeg blijft', function () {
    $user = redacteur();
    $hash = $user->password;

    $this->actingAs(admin())
        ->put(route('beheer.gebruikers.update', $user), [
            'name' => 'Nieuwe naam',
            'email' => $user->email,
            'role' => 'redacteur',
            'is_active' => false,
            'password' => '',
            'password_confirmation' => '',
        ])
        ->assertSessionHasNoErrors();

    expect($user->fresh())
        ->name->toBe('Nieuwe naam')
        ->is_active->toBeFalse()
        ->password->toBe($hash);
});

it('laat een beheerder zichzelf niet deactiveren of degraderen', function () {
    $admin = admin();

    $this->actingAs($admin)->put(route('beheer.gebruikers.update', $admin), [
        'name' => $admin->name,
        'email' => $admin->email,
        'role' => 'redacteur',
        'is_active' => false,
    ]);

    expect($admin->fresh())
        ->role->toBe(Role::Admin)
        ->is_active->toBeTrue();
});

it('weigert een redacteur', function () {
    $this->actingAs(redacteur())
        ->post(route('beheer.gebruikers.store'), ['name' => 'X'])
        ->assertForbidden();
});

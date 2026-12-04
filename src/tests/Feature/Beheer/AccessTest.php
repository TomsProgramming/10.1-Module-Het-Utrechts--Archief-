<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(fn () => tour());

it('stuurt gasten door naar het inlogscherm', function (string $url) {
    $this->get($url)->assertRedirect(route('login'));
})->with([
    '/beheer',
    '/beheer/locaties',
    '/beheer/route',
    '/beheer/instellingen',
    '/beheer/gebruikers',
]);

it('laat een redacteur de inhoud beheren', function (string $route) {
    $this->actingAs(redacteur())->get(route($route))->assertOk();
})->with([
    'beheer.dashboard',
    'beheer.locaties.index',
    'beheer.locaties.create',
    'beheer.locaties.prullenbak',
    'beheer.route.index',
    'beheer.geluiden.index',
]);

// T16: een redacteur kan niet bij instellingen en gebruikers.
it('weigert een redacteur bij instellingen en gebruikers', function (string $route) {
    $this->actingAs(redacteur())->get(route($route))->assertForbidden();
})->with([
    'beheer.instellingen.edit',
    'beheer.gebruikers.index',
    'beheer.gebruikers.create',
]);

it('laat een beheerder bij instellingen en gebruikers', function (string $route) {
    $this->actingAs(admin())->get(route($route))->assertOk();
})->with([
    'beheer.instellingen.edit',
    'beheer.gebruikers.index',
]);

it('deelt de rol van de gebruiker met de frontend', function () {
    $this->actingAs(admin())
        ->get(route('beheer.dashboard'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('beheer/dashboard')
            ->where('auth.user.isAdmin', true)
            ->where('auth.user.roleLabel', 'Beheerder')
            ->missing('auth.user.password'),
        );
});

it('logt een gedeactiveerde gebruiker direct uit', function () {
    $user = User::factory()->inactive()->create();

    $this->actingAs($user)
        ->get(route('beheer.dashboard'))
        ->assertRedirect(route('login'));

    $this->assertGuest();
});

it('laat een gedeactiveerde gebruiker niet inloggen', function () {
    $user = User::factory()->inactive()->create();

    $this->post(route('login.store'), ['email' => $user->email, 'password' => 'password'])
        ->assertSessionHasErrors('email');

    $this->assertGuest();
});

it('heeft geen registratie of wachtwoord-vergeten', function () {
    $this->get('/register')->assertNotFound();
    $this->get('/forgot-password')->assertNotFound();
});

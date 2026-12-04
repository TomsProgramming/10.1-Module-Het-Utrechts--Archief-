<?php

namespace App\Http\Requests\Beheer;

use App\Enums\Role;
use App\Models\User;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

/**
 * Accounts van medewerkers (alleen admin). Er is geen openbare registratie.
 */
class UserRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->route('user');

        return $user instanceof User
            ? $this->user()->can('update', $user)
            : $this->user()->can('create', User::class);
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'email' => is_string($this->email) ? strtolower(trim($this->email)) : $this->email,
            'is_active' => $this->has('is_active') ? $this->boolean('is_active') : true,
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $user = $this->route('user');
        $editing = $user instanceof User;

        return [
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', Rule::unique(User::class)->ignore($editing ? $user->id : null)],
            'role' => ['required', Rule::enum(Role::class)],
            'is_active' => ['boolean'],
            'password' => [$editing ? 'nullable' : 'required', 'string', Password::defaults(), 'confirmed'],
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            $user = $this->route('user');

            // Een admin kan zichzelf niet buitensluiten.
            if ($user instanceof User && $user->is($this->user())) {
                if (! $this->boolean('is_active')) {
                    $validator->errors()->add('is_active', 'Je kunt je eigen account niet deactiveren.');
                }

                if ($this->input('role') !== Role::Admin->value) {
                    $validator->errors()->add('role', 'Je kunt je eigen rol niet wijzigen. Vraag een andere beheerder.');
                }
            }
        });
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'name' => 'naam',
            'email' => 'e-mailadres',
            'role' => 'rol',
            'password' => 'wachtwoord',
        ];
    }
}

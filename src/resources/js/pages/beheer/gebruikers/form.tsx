import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Save } from 'lucide-react';
import type { FormEvent } from 'react';
import { ErrorSummary, Field, fieldProps } from '@/components/beheer/field';
import { PageBody, PageHeader } from '@/components/beheer/page-header';
import { ToggleRow } from '@/components/beheer/toggle-row';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { useUnsavedChanges } from '@/hooks/use-unsaved-changes';
import { cn } from '@/lib/utils';
import { index, store, update } from '@/routes/beheer/gebruikers';

type Role = 'admin' | 'redacteur';

type Props = {
    user: {
        id: number;
        name: string;
        email: string;
        role: Role;
        is_active: boolean;
        isSelf: boolean;
    } | null;
    roles: { value: Role; label: string; description: string }[];
    passwordRules: string;
};

export default function UserForm({ user, roles, passwordRules }: Props) {
    const isNew = user === null;
    const form = useForm({
        name: user?.name ?? '',
        email: user?.email ?? '',
        role: user?.role ?? ('redacteur' as Role),
        is_active: user?.is_active ?? true,
        password: '',
        password_confirmation: '',
    });
    const { errors } = form;

    useUnsavedChanges(form.isDirty && !form.processing);

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.submit(isNew ? store() : update(user.id), {
            preserveScroll: true,
            onSuccess: () => form.reset('password', 'password_confirmation'),
        });
    };

    return (
        <>
            <Head
                title={isNew ? 'Nieuwe gebruiker' : `Bewerken: ${user.name}`}
            />
            <PageBody>
                <PageHeader
                    title={
                        <span className="flex items-center gap-3">
                            <Link
                                href={index()}
                                className="-ml-1 grid size-8 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                                aria-label="Terug naar alle gebruikers"
                            >
                                <ArrowLeft className="size-5" />
                            </Link>
                            {isNew ? 'Nieuwe gebruiker' : user.name}
                        </span>
                    }
                    description={
                        isNew
                            ? 'De nieuwe gebruiker logt in met dit e-mailadres en wachtwoord. Geef het wachtwoord persoonlijk door.'
                            : undefined
                    }
                    actions={
                        <Button
                            type="submit"
                            form="gebruiker"
                            size="lg"
                            disabled={form.processing}
                            className="min-w-32"
                        >
                            {form.processing ? <Spinner /> : <Save />}
                            {form.processing ? 'Opslaan…' : 'Opslaan'}
                        </Button>
                    }
                />

                <form
                    id="gebruiker"
                    onSubmit={submit}
                    noValidate
                    className="grid max-w-2xl gap-6"
                >
                    <ErrorSummary errors={errors} />

                    <section
                        className="grid gap-4 rounded-xl border bg-card p-5"
                        aria-labelledby="sectie-account"
                    >
                        <h2 id="sectie-account" className="font-semibold">
                            Account
                        </h2>
                        <Field
                            id="name"
                            label="Naam"
                            required
                            error={errors.name}
                        >
                            <Input
                                {...fieldProps('name', errors.name)}
                                value={form.data.name}
                                onChange={(event) =>
                                    form.setData('name', event.target.value)
                                }
                                autoComplete="off"
                                maxLength={120}
                            />
                        </Field>
                        <Field
                            id="email"
                            label="E-mailadres"
                            required
                            error={errors.email}
                        >
                            <Input
                                {...fieldProps('email', errors.email)}
                                type="email"
                                spellCheck={false}
                                value={form.data.email}
                                onChange={(event) =>
                                    form.setData(
                                        'email',
                                        event.target.value.toLowerCase(),
                                    )
                                }
                                autoComplete="off"
                                maxLength={255}
                            />
                        </Field>
                    </section>

                    <section
                        className="grid gap-4 rounded-xl border bg-card p-5"
                        aria-labelledby="sectie-rol"
                    >
                        <h2 id="sectie-rol" className="font-semibold">
                            Rol en toegang
                        </h2>
                        <fieldset
                            className="grid gap-2"
                            aria-describedby={
                                errors.role ? 'role-error' : undefined
                            }
                        >
                            <legend className="mb-1 text-sm font-medium">
                                Rol
                            </legend>
                            {roles.map((role) => {
                                const disabled =
                                    Boolean(user?.isSelf) &&
                                    role.value !== user?.role;

                                return (
                                    <label
                                        key={role.value}
                                        className={cn(
                                            'flex cursor-pointer items-start gap-3 rounded-lg border px-4 py-3 transition-colors duration-150 has-[:checked]:border-primary has-[:checked]:bg-primary/5 has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50',
                                            disabled &&
                                                'cursor-not-allowed opacity-60',
                                        )}
                                    >
                                        <input
                                            type="radio"
                                            name="role"
                                            value={role.value}
                                            checked={
                                                form.data.role === role.value
                                            }
                                            onChange={() =>
                                                form.setData('role', role.value)
                                            }
                                            disabled={disabled}
                                            className="mt-1 accent-primary"
                                        />
                                        <span className="grid gap-0.5">
                                            <span className="text-sm font-medium">
                                                {role.label}
                                            </span>
                                            <span className="text-xs text-muted-foreground">
                                                {role.description}
                                            </span>
                                        </span>
                                    </label>
                                );
                            })}
                            {errors.role && (
                                <p
                                    id="role-error"
                                    className="text-sm font-medium text-destructive"
                                >
                                    {errors.role}
                                </p>
                            )}
                        </fieldset>
                        {user?.isSelf ? (
                            <p className="rounded-lg bg-muted/60 px-4 py-3 text-sm text-muted-foreground">
                                Dit is je eigen account. Je kunt je eigen rol
                                niet wijzigen en jezelf niet deactiveren, zodat
                                er altijd een beheerder overblijft.
                            </p>
                        ) : (
                            <ToggleRow
                                id="is_active"
                                label="Account is actief"
                                description="Uit: deze persoon kan niet meer inloggen. Wat hij of zij heeft gemaakt, blijft bewaard."
                                checked={form.data.is_active}
                                onChange={(value) =>
                                    form.setData('is_active', value)
                                }
                            />
                        )}
                    </section>

                    <section
                        className="grid gap-4 rounded-xl border bg-card p-5"
                        aria-labelledby="sectie-wachtwoord"
                    >
                        <div>
                            <h2
                                id="sectie-wachtwoord"
                                className="font-semibold"
                            >
                                Wachtwoord
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                {isNew
                                    ? 'Minimaal 12 tekens.'
                                    : 'Laat leeg om het huidige wachtwoord te houden. Een nieuw wachtwoord heeft minimaal 12 tekens.'}
                            </p>
                        </div>
                        <Field
                            id="password"
                            label={isNew ? 'Wachtwoord' : 'Nieuw wachtwoord'}
                            required={isNew}
                            error={errors.password}
                        >
                            <PasswordInput
                                {...fieldProps('password', errors.password)}
                                value={form.data.password}
                                onChange={(event) =>
                                    form.setData('password', event.target.value)
                                }
                                autoComplete="new-password"
                                passwordrules={passwordRules}
                            />
                        </Field>
                        <Field
                            id="password_confirmation"
                            label="Herhaal het wachtwoord"
                            required={isNew}
                            error={errors.password_confirmation}
                        >
                            <PasswordInput
                                {...fieldProps(
                                    'password_confirmation',
                                    errors.password_confirmation,
                                )}
                                value={form.data.password_confirmation}
                                onChange={(event) =>
                                    form.setData(
                                        'password_confirmation',
                                        event.target.value,
                                    )
                                }
                                autoComplete="new-password"
                            />
                        </Field>
                    </section>
                </form>
            </PageBody>
        </>
    );
}

UserForm.layout = {
    breadcrumbs: [{ title: 'Gebruikers', href: index() }],
};

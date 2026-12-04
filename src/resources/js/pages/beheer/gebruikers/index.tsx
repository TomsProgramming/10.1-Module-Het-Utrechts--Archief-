import { Head, Link } from '@inertiajs/react';
import { Pencil, UserPlus } from 'lucide-react';
import { PageBody, PageHeader } from '@/components/beheer/page-header';
import { StatusBadge } from '@/components/beheer/status-badge';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/beheer-types';
import { create, edit, index } from '@/routes/beheer/gebruikers';

type Props = {
    users: {
        id: number;
        name: string;
        email: string;
        role: 'admin' | 'redacteur';
        roleLabel: string;
        is_active: boolean;
        createdAt: string | null;
    }[];
};

export default function UsersIndex({ users }: Props) {
    return (
        <>
            <Head title="Gebruikers" />
            <PageBody>
                <PageHeader
                    title="Gebruikers"
                    description="Medewerkers die het CMS gebruiken. Redacteuren beheren de inhoud; beheerders ook de instellingen en gebruikers. Een gedeactiveerd account kan niet meer inloggen."
                    actions={
                        <Button asChild>
                            <Link href={create()}>
                                <UserPlus />
                                Nieuwe gebruiker
                            </Link>
                        </Button>
                    }
                />

                <div className="overflow-x-auto rounded-xl border bg-card">
                    <table className="w-full min-w-[40rem] text-sm">
                        <caption className="sr-only">
                            Alle gebruikers van het CMS
                        </caption>
                        <thead className="border-b bg-muted/40 text-left text-xs font-medium tracking-wide text-muted-foreground uppercase">
                            <tr>
                                <th scope="col" className="px-5 py-3">
                                    Naam
                                </th>
                                <th scope="col" className="px-5 py-3">
                                    Rol
                                </th>
                                <th scope="col" className="px-5 py-3">
                                    Status
                                </th>
                                <th scope="col" className="px-5 py-3">
                                    Sinds
                                </th>
                                <th scope="col" className="px-5 py-3">
                                    <span className="sr-only">Acties</span>
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {users.map((user) => (
                                <tr
                                    key={user.id}
                                    className={
                                        user.is_active
                                            ? ''
                                            : 'text-muted-foreground'
                                    }
                                >
                                    <td className="px-5 py-3">
                                        <p className="font-medium text-foreground">
                                            {user.name}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {user.email}
                                        </p>
                                    </td>
                                    <td className="px-5 py-3">
                                        <StatusBadge
                                            tone={
                                                user.role === 'admin'
                                                    ? 'info'
                                                    : 'neutral'
                                            }
                                        >
                                            {user.roleLabel}
                                        </StatusBadge>
                                    </td>
                                    <td className="px-5 py-3">
                                        {user.is_active ? (
                                            <StatusBadge tone="success">
                                                Actief
                                            </StatusBadge>
                                        ) : (
                                            <StatusBadge tone="danger">
                                                Gedeactiveerd
                                            </StatusBadge>
                                        )}
                                    </td>
                                    <td className="px-5 py-3 text-xs">
                                        {formatDate(user.createdAt)}
                                    </td>
                                    <td className="px-5 py-3 text-right">
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            asChild
                                        >
                                            <Link
                                                href={edit(user.id)}
                                                aria-label={`${user.name} bewerken`}
                                            >
                                                <Pencil />
                                                Bewerken
                                            </Link>
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </PageBody>
        </>
    );
}

UsersIndex.layout = {
    breadcrumbs: [{ title: 'Gebruikers', href: index() }],
};

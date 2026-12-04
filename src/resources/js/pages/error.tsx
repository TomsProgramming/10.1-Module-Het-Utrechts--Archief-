import { Head, Link } from '@inertiajs/react';
import { home } from '@/routes';
import { dashboard } from '@/routes/beheer';

const messages: Record<number, { title: string; text: string }> = {
    403: {
        title: 'Geen toegang',
        text: 'Je hebt geen toestemming om deze pagina te bekijken. Vraag een beheerder als je denkt dat dit niet klopt.',
    },
    404: {
        title: 'Pagina niet gevonden',
        text: 'Deze pagina bestaat niet (meer). Misschien is de link verouderd.',
    },
    500: {
        title: 'Er ging iets mis',
        text: 'Er is een fout opgetreden aan onze kant. Probeer het over een paar minuten opnieuw.',
    },
    503: {
        title: 'Even onderhoud',
        text: 'De webapp wordt bijgewerkt en is zo weer beschikbaar.',
    },
};

/**
 * Foutpagina voor zowel de webapp als het CMS (403, 404, 500, 503).
 */
export default function ErrorPage({ status }: { status: number }) {
    const message = messages[status] ?? messages[500];
    const inCms =
        typeof window !== 'undefined' &&
        /^\/(beheer|settings)/.test(window.location.pathname);

    return (
        <>
            <Head title={message.title} />
            <main className="relative grid min-h-dvh place-items-center bg-papier px-6 text-inkt">
                <div
                    className="absolute inset-x-0 top-0 flex h-1.5"
                    aria-hidden="true"
                >
                    <span className="flex-1 bg-hua-rood" />
                    <span className="flex-1 bg-hua-groen" />
                    <span className="flex-1 bg-hua-blauw" />
                </div>
                <div className="max-w-lg text-center">
                    <p className="font-mono text-sm font-semibold tracking-widest text-hua-rood tabular-nums">
                        FOUT {status}
                    </p>
                    <h1 className="mt-3 text-4xl font-bold tracking-tight text-balance">
                        {message.title}
                    </h1>
                    <p className="mt-4 text-lg text-pretty text-inkt/75">
                        {message.text}
                    </p>
                    <div className="mt-8 flex flex-wrap justify-center gap-3">
                        <Link
                            href={inCms ? dashboard() : home()}
                            className="inline-flex h-12 items-center rounded-lg bg-hua-rood px-6 font-semibold text-white transition-[background-color,scale] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-hua-rood-donker focus-visible:ring-4 focus-visible:ring-hua-blauw/50 focus-visible:outline-none active:scale-[0.97]"
                        >
                            {inCms
                                ? 'Naar het dashboard'
                                : 'Terug naar de vaartocht'}
                        </Link>
                    </div>
                    <p className="mt-10 text-sm text-inkt/60">
                        Het Utrechts Archief · Ontmoet de Oudegracht
                    </p>
                </div>
            </main>
        </>
    );
}

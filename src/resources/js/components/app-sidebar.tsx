import { Link, usePage } from '@inertiajs/react';
import {
    AudioLines,
    ExternalLink,
    LayoutGrid,
    MapPin,
    Route,
    Settings2,
    Users,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { home } from '@/routes';
import { dashboard } from '@/routes/beheer';
import gebruikers from '@/routes/beheer/gebruikers';
import geluiden from '@/routes/beheer/geluiden';
import instellingen from '@/routes/beheer/instellingen';
import locaties from '@/routes/beheer/locaties';
import route from '@/routes/beheer/route';
import type { NavItem } from '@/types';

/**
 * Vaste zijbalk van het CMS (technisch ontwerp 8.2). Instellingen en Gebruikers zijn alleen voor een admin.
 */
export function AppSidebar() {
    const { auth } = usePage().props;

    const content: NavItem[] = [
        {
            title: 'Dashboard',
            href: dashboard(),
            icon: LayoutGrid,
            exact: true,
        },
        { title: 'Locaties', href: locaties.index(), icon: MapPin },
        { title: 'Route', href: route.index(), icon: Route },
        { title: 'Geluiden', href: geluiden.index(), icon: AudioLines },
    ];

    const admin: NavItem[] = auth.user?.isAdmin
        ? [
              {
                  title: 'Instellingen',
                  href: instellingen.edit(),
                  icon: Settings2,
              },
              { title: 'Gebruikers', href: gebruikers.index(), icon: Users },
          ]
        : [];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain label="Inhoud" items={content} />
                {admin.length > 0 && <NavMain label="Beheer" items={admin} />}
            </SidebarContent>

            <SidebarFooter>
                <SidebarGroup className="group-data-[collapsible=icon]:p-0">
                    <SidebarGroupContent>
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <SidebarMenuButton
                                    asChild
                                    tooltip={{ children: 'Bekijk de webapp' }}
                                >
                                    <a
                                        href={home.url()}
                                        target="_blank"
                                        rel="noopener"
                                    >
                                        <ExternalLink />
                                        <span>Bekijk de webapp</span>
                                    </a>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}

export type User = {
    id: number;
    name: string;
    email: string;
    role: 'admin' | 'redacteur';
    roleLabel: string;
    isAdmin: boolean;
    avatar?: string;
};

export type Auth = {
    user: User | null;
};

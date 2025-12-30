import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

// Mock user type - exported for use in other modules
export interface MockUser {
    id: string;
    email: string;
    passwordHash: string;
    createdAt: Date;
    updatedAt: Date;
    profile: {
        id: string;
        userId: string;
        displayName: string;
        firstName: string;
        lastName: string;
        bio: string | null;
    };
}

// Mock data for when database is not available
// Password hash for 'password123' - bcrypt with 10 rounds
const MOCK_PASSWORD_HASH = '$2b$10$rO5DcmkHN8eM0P0RqVeO8e5PCMzQZWR0ey0y1qRQdQK4tZMPCxhPy';

const mockUsers: MockUser[] = [
    {
        id: '1',
        email: 'actor@example.com',
        passwordHash: MOCK_PASSWORD_HASH,
        createdAt: new Date(),
        updatedAt: new Date(),
        profile: {
            id: '1',
            userId: '1',
            displayName: 'John Actor',
            firstName: 'John',
            lastName: 'Actor',
            bio: 'Award-winning actor with 10+ years experience',
        },
    },
    {
        id: '2',
        email: 'director@example.com',
        passwordHash: MOCK_PASSWORD_HASH,
        createdAt: new Date(),
        updatedAt: new Date(),
        profile: {
            id: '2',
            userId: '2',
            displayName: 'Jane Director',
            firstName: 'Jane',
            lastName: 'Director',
            bio: 'Independent filmmaker and visual storyteller',
        },
    },
];

@Injectable()
export class UsersService {
    private readonly logger = new Logger(UsersService.name);

    constructor(private prisma: PrismaService) { }

    async findByEmail(email: string) {
        if (!this.prisma.isReady()) {
            return mockUsers.find(u => u.email === email) || null;
        }
        return this.prisma.user.findUnique({
            where: { email },
            include: {
                profile: true,
            },
        });
    }

    async findByUsername(username: string) {
        if (!this.prisma.isReady()) {
            return mockUsers.find(u => u.profile?.displayName === username) || null;
        }
        return this.prisma.user.findFirst({
            where: {
                profile: {
                    displayName: username,
                },
            },
            include: {
                profile: true,
            },
        });
    }

    async findById(id: string) {
        if (!this.prisma.isReady()) {
            return mockUsers.find(u => u.id === id) || null;
        }
        return this.prisma.user.findUnique({
            where: { id },
            include: {
                profile: true,
            },
        });
    }

    async create(data: any) {
        if (!this.prisma.isReady()) {
            const newUser: MockUser = {
                id: String(mockUsers.length + 1),
                email: data.email,
                passwordHash: data.passwordHash || MOCK_PASSWORD_HASH,
                createdAt: new Date(),
                updatedAt: new Date(),
                profile: {
                    id: String(mockUsers.length + 1),
                    userId: String(mockUsers.length + 1),
                    displayName: `${data.firstName} ${data.lastName}`,
                    firstName: data.firstName,
                    lastName: data.lastName,
                    bio: null,
                },
            };
            mockUsers.push(newUser);
            return newUser;
        }
        return this.prisma.user.create({
            data: {
                email: data.email,
                passwordHash: data.passwordHash,
                profile: {
                    create: {
                        firstName: data.firstName,
                        lastName: data.lastName,
                        displayName: `${data.firstName} ${data.lastName}`,
                    },
                },
            },
            include: {
                profile: true,
            },
        });
    }

    async update(id: string, data: any) {
        if (!this.prisma.isReady()) {
            const user = mockUsers.find(u => u.id === id);
            if (user) {
                Object.assign(user, data);
            }
            return user;
        }
        return this.prisma.user.update({
            where: { id },
            data,
        });
    }

    async findAll(params?: any) {
        if (!this.prisma.isReady()) {
            const limit = params?.limit || 20;
            const offset = params?.offset || 0;
            return mockUsers.slice(offset, offset + limit);
        }
        return this.prisma.user.findMany({
            include: {
                profile: true,
            },
            take: params?.limit || 20,
            skip: params?.offset || 0,
        });
    }
}

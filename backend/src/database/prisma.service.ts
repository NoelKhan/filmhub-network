import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
    private readonly logger = new Logger(PrismaService.name);
    private isConnected = false;

    async onModuleInit() {
        try {
            await this.$connect();
            this.isConnected = true;
            this.logger.log('✅ Database connected successfully');
        } catch (error) {
            this.logger.warn('⚠️ Database connection failed - running in mock mode');
            this.logger.warn('To use database features, please set up PostgreSQL');
            this.isConnected = false;
        }
    }

    async onModuleDestroy() {
        if (this.isConnected) {
            await this.$disconnect();
        }
    }

    isReady(): boolean {
        return this.isConnected;
    }

    async cleanDatabase() {
        if (process.env.NODE_ENV === 'production') {
            throw new Error('Cannot clean database in production');
        }

        if (!this.isConnected) {
            throw new Error('Database not connected');
        }

        const models = Reflect.ownKeys(this).filter((key) => key[0] !== '_');

        return Promise.all(models.map((modelKey) => this[modelKey].deleteMany()));
    }
}

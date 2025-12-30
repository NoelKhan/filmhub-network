import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { PrismaService } from '../../database/prisma.service';

@ApiTags('health')
@Controller()
export class HealthController {
    constructor(private prisma: PrismaService) { }

    @Get('health')
    @ApiOperation({ summary: 'Health check' })
    async health() {
        return {
            status: 'ok',
            timestamp: new Date().toISOString(),
            service: 'FilmHub Network API',
            version: '1.0.0',
            database: this.prisma.isReady() ? 'connected' : 'mock mode',
        };
    }

    @Get()
    @ApiOperation({ summary: 'API root' })
    async root() {
        return {
            name: 'FilmHub Network API',
            version: '1.0.0',
            description: 'Social networking platform for the film industry',
            docs: '/api/docs',
            health: '/health',
            endpoints: {
                users: '/users',
                health: '/health',
            },
        };
    }
}

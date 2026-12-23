import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module.js';
import { ServerModule } from './server/server.module.js';
import { ScheduleModule } from '@nestjs/schedule';
import { MetricModule } from './metric/metric.module.js';
import { ApplicationModule } from './application/application.module.js';
import { EnvironmentModule } from './environment/environment.module.js';
import { AlertRuleModule } from './alert-rule/alert-rule.module.js';
import { ProjectModule } from './project/project.module.js';
import { TeamModule } from './team/team.module.js';
import { UserModule } from './user/user.module.js';
import { DashboardModule } from './dashboard/dashboard.module.js';
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DB_HOST'),
        port: Number(configService.get('DB_PORT')),
        username: configService.get('DB_USER'),
        password: configService.get('DB_PASSWORD'),
        database: configService.get('DB_NAME'),
        autoLoadEntities: true,
        synchronize: true,
      }),
    }),
    AuthModule,
    ServerModule,
    MetricModule,
    ApplicationModule,
    EnvironmentModule,
    AlertRuleModule,
    ProjectModule,
    TeamModule,
    UserModule,
    DashboardModule,
  ],
})
export class AppModule {}
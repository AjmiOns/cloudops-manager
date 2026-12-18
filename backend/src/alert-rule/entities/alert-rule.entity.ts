import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { ServerEntity } from '../../server/entities/server.entity.js';

@Entity('alert_rules')
export class AlertRuleEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  metricType: string;

  @Column({ type: 'float' })
  threshold: number;

  @Column()
  severity: string;

  @ManyToOne((type) => ServerEntity, (e) => e.id, { onDelete: 'CASCADE' })
  server: ServerEntity;
}
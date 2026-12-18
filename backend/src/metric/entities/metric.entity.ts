import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { ServerEntity } from '../../server/entities/server.entity.js';

@Entity('metrics')
export class MetricEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'float' })
  cpuUsage: number;

  @Column({ type: 'float' })
  ramUsage: number;

  @Column({ type: 'boolean' })
  isUp: boolean;

  @Column({ type: 'timestamp' })
  timestamp: Date;

  @ManyToOne((type) => ServerEntity, (e) => e.id, { onDelete: 'CASCADE' })
  server: ServerEntity;
}
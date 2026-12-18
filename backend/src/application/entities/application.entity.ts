import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { EnvironmentEntity } from '../../environment/entities/environment.entity.js';
import { ServerEntity } from '../../server/entities/server.entity.js';

@Entity('applications')
export class ApplicationEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  version: string;

  @Column()
  status: string;

  @ManyToOne((type) => EnvironmentEntity, (e) => e.id)
  environment: EnvironmentEntity;

  @ManyToOne((type) => ServerEntity, (e) => e.id, { onDelete: 'CASCADE' })
  server: ServerEntity;
}
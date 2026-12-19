import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { ProjectEntity } from '../../project/entities/project.entity.js';

@Entity('servers')
export class ServerEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  provider: string;

  @Column()
  region: string;

  @Column({ type: 'int' })
  cpu: number;

  @Column({ type: 'int' })
  ram: number;

  @Column({ type: 'int' })
  storage: number;

  @Column()
  ip: string;

  @Column()
  status: string;

  @ManyToOne((type) => ProjectEntity, (e) => e.id, { onDelete: 'SET NULL' })
  project: ProjectEntity;
}
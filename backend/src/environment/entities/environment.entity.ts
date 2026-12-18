import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { ProjectEntity } from '../../project/entities/project.entity.js';

@Entity('environments')
export class EnvironmentEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  type: string;

  @ManyToOne((type) => ProjectEntity, (e) => e.id, { onDelete: 'CASCADE' })
  project: ProjectEntity;
}
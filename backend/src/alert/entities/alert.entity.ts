import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { AlertRuleEntity } from '../../alert-rule/entities/alert-rule.entity.js';

@Entity('alerts')
export class AlertEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  message: string;

  @Column()
  severity: string;

  @Column()
  status: string;

  @CreateDateColumn()
  createdAt: Date;

  @ManyToOne((type) => AlertRuleEntity, (e) => e.id, { onDelete: 'CASCADE' })
  rule: AlertRuleEntity;
}
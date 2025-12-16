import { Column, Entity, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { NewsStatus } from '../news-status.enum';

@Entity({ name: 'news_posts' })
export class NewsPost {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'text' })
  title_id: string;

  @Column({ type: 'text' })
  content_id: string;

  @Column({ type: 'text', nullable: true })
  title_en: string | null;

  @Column({ type: 'text', nullable: true })
  content_en: string | null;

  @Column({ type: 'enum', enum: NewsStatus, default: NewsStatus.DRAFT })
  status: NewsStatus;

  @Column({ type: 'uuid' })
  created_by: string;

  @Column({ type: 'uuid', nullable: true })
  approved_by: string | null;

  @Column({ type: 'uuid', nullable: true })
  published_by: string | null;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}

import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn, Index } from "typeorm";
import { ArticleStatus } from "../article-status.enum";

@Entity({ name: "articles" })
export class ArticleEntity {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "varchar", length: 255 })
  @Index()
  title_id: string;

  @Column({ type: "text" })
  content_id: string;

  @Column({ type: "varchar", length: 255, nullable: true })
  title_en: string | null;

  @Column({ type: "text", nullable: true })
  content_en: string | null;

  @Column({ type: "varchar", length: 32, default: ArticleStatus.DRAFT })
  status: ArticleStatus;

  @CreateDateColumn({ type: "timestamptz" })
  created_at: Date;

  @UpdateDateColumn({ type: "timestamptz" })
  updated_at: Date;
}


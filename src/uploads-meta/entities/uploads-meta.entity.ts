import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, Index } from 'typeorm';

@Entity({ name: 'uploads' })
@Index('ux_uploads_bucket_object', ['bucket','objectName'], { unique: true })
export class UploadsMeta {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 191 })
  bucket: string;

  @Column({ type: 'varchar', length: 191, name: 'object_name' })
  objectName: string;

  @Column({ type: 'text', nullable: true })
  etag: string | null;

  @Column({ type: 'bigint', nullable: true })
  size: string | null;

  @Column({ type: 'text', name: 'content_type', nullable: true })
  contentType: string | null;

  @Column({ type: 'text', name: 'uploaded_by', nullable: true })
  uploadedBy: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}




import { IsEnum, IsOptional, IsString, MaxLength } from "class-validator";
import { ArticleStatus } from "../article-status.enum";

export class UpdateArticleDto {
  @IsOptional()
  @IsString()
  @MaxLength(255)
  title_id?: string;

  @IsOptional()
  @IsString()
  content_id?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  title_en?: string | null;

  @IsOptional()
  @IsString()
  content_en?: string | null;

  @IsOptional()
  @IsEnum(ArticleStatus)
  status?: ArticleStatus;
}

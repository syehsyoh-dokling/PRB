import { PartialType } from '@nestjs/mapped-types';
import { CreateUploadsMetaDto } from './create-uploads-meta.dto';

export class UpdateUploadsMetaDto extends PartialType(CreateUploadsMetaDto) {}

import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UseGuards } from '@nestjs/common';
import { Body, Controller, Delete, Get, Param, Patch, Post, ParseUUIDPipe } from '@nestjs/common';
import { UploadsMetaService } from './uploads-meta.service';
import { CreateUploadsMetaDto } from './dto/create-uploads-meta.dto';
import { UpdateUploadsMetaDto } from './dto/update-uploads-meta.dto';

@Controller('uploads-meta')
@UseGuards(JwtAuthGuard)
export class UploadsMetaController {
  constructor(private readonly service: UploadsMetaService) {}

  @Post()
  create(@Body() dto: CreateUploadsMetaDto) {
    return this.service.create(dto);
  }

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  findOne(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', new ParseUUIDPipe()) id: string, @Body() dto: UpdateUploadsMetaDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.service.remove(id);
  }
}



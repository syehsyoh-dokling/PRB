import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PolicyGuard } from '../common/guards/policy.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Policy } from '../common/decorators/policy.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums/user-role.enum';
import { CreateUploadsMetaDto } from './dto/create-uploads-meta.dto';
import { UpdateUploadsMetaDto } from './dto/update-uploads-meta.dto';
import { UploadsMetaService } from './uploads-meta.service';

@Controller('uploads-meta')
@UseGuards(JwtAuthGuard, RolesGuard, PolicyGuard)
@Roles(UserRole.ADMIN, UserRole.SUPERADMIN)
export class UploadsMetaController {
  constructor(private readonly service: UploadsMetaService) {}

  @Post()
  @Policy('uploads', 'meta.write')
  create(@Body() dto: CreateUploadsMetaDto) {
    return this.service.create(dto);
  }

  @Get()
  @Policy('uploads', 'meta.read')
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @Policy('uploads', 'meta.read')
  findOne(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  @Policy('uploads', 'meta.write')
  update(@Param('id', new ParseUUIDPipe()) id: string, @Body() dto: UpdateUploadsMetaDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @Policy('uploads', 'meta.write')
  remove(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.service.remove(id);
  }
}


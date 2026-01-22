 param($m) $m.Value + " param($m) $m.Value + "import { Policy } from '../common/policy/policy.decorator';`r`n" @Controller('uploads-meta')
@UseGuards(JwtAuthGuard, PolicyGuard)
export class UploadsMetaController {
  constructor(private readonly service: UploadsMetaService) {}

  @Post()
    @Policy('uploads','meta.write')
  create(@Body() dto: CreateUploadsMetaDto) {
    return this.service.create(dto);
  }

  @Get()
    @Policy('uploads','meta.read')
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
    @Policy('uploads','meta.read')
  findOne(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id')
    @Policy('uploads','meta.write')
  update(@Param('id', new ParseUUIDPipe()) id: string, @Body() dto: UpdateUploadsMetaDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
    @Policy('uploads','meta.write')
  remove(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.service.remove(id);
  }
}






import { Body, Controller, Post } from '@nestjs/common'
import { AppService } from './app.service'
import { GeneratePdfDto } from './dto/pdf-opts.dto'
import { ApiTags } from '@nestjs/swagger'

@ApiTags('pdf')
@Controller('pdf')
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Post('/generate')
  async generate(@Body() dto: GeneratePdfDto): Promise<Buffer> {
    return this.appService.generatePDF(dto)
  }
}

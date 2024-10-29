import { BadRequestException, Injectable } from '@nestjs/common'
import { InjectBrowser } from 'nest-puppeteer'
import type { Browser, PDFOptions } from 'puppeteer'
import { GeneratePdfDto } from './dto/pdf-opts.dto'

@Injectable()
export class AppService {
  constructor(@InjectBrowser() private readonly browser: Browser) {}

  async generatePDF(dto: GeneratePdfDto): Promise<Buffer> {
    try {
      const page = await this.browser.newPage()

      try {
        // Configure viewport if provided
        if (dto.launch?.defaultViewport) {
          await page.setViewport({
            width: dto.launch.defaultViewport.width ?? 1920,
            height: dto.launch.defaultViewport.height ?? 1080,
          })
        }

        // Navigate to the URL
        if (dto.goto) {
          await page.goto(dto.goto.url, {
            waitUntil: dto.goto.options?.waitUntil ?? ['networkidle0'],
            timeout: dto.goto.options?.timeout ?? 30000,
          })
        }

        // Wait for selector if specified
        if (dto.waitForSelector) {
          await page.waitForSelector(dto.waitForSelector.selector, {
            visible: dto.waitForSelector.options?.visible,
            hidden: dto.waitForSelector.options?.hidden,
            timeout: dto.waitForSelector.options?.timeout ?? 30000,
          })
        }

        const pdfOptions: PDFOptions = {
          printBackground: dto.pdf?.printBackground ?? true,
          format: dto.pdf?.format ?? 'A4',
          margin: dto.pdf?.margin ?? {
            top: '1cm',
            right: '1cm',
            bottom: '1cm',
            left: '1cm',
          },
          scale: dto.pdf?.scale ?? 1,
          landscape: dto.pdf?.landscape ?? false,
        }

        if (dto.pdf?.displayHeaderFooter) {
          pdfOptions.displayHeaderFooter = true
          pdfOptions.headerTemplate = dto.pdf.headerTemplate ?? ''
          pdfOptions.footerTemplate = dto.pdf.footerTemplate ?? ''
        }

        const buffer = await page.pdf(pdfOptions)

        return Buffer.from(buffer)
      } finally {
        await page.close()
      }
    } catch (error) {
      throw new BadRequestException(
        `Failed to generate PDF: ${error.message ?? 'Unknown error occurred'}`,
      )
    }
  }
}

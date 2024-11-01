import { BadRequestException, Injectable, Logger } from '@nestjs/common'
import type { Page, PDFOptions } from 'puppeteer'
import { GeneratePdfDto } from './dto/pdf-opts.dto'
import { InjectCore, PuppeteerCore, PuppeteerInstance } from 'nestjs-pptr'
import * as fs from 'fs/promises'

@Injectable()
export class AppService {
  private readonly logger = new Logger(AppService.name)

  constructor(@InjectCore() private readonly puppeteer: PuppeteerCore) {}
  private getUniqueInstanceName(): string {
    const nanoid = Array.from({ length: 5 })
      .map(() => Math.floor(Math.random() * 10))
      .join('')
    return `app_${Date.now()}_${nanoid}`
  }

  async generatePDF(dto: GeneratePdfDto): Promise<Buffer> {
    let instance: PuppeteerInstance | null = null
    let page: Page | null = null

    try {
      this.logger.log('Validating input parameters...')
      this.validateInput(dto)

      this.logger.log('Launching Puppeteer...')

      const instanceName = this.getUniqueInstanceName()
      instance = await this.puppeteer.launch(instanceName, {
        headless: dto.launch?.headless ?? true,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
        ],
        defaultViewport: dto.launch?.defaultViewport
          ? {
              width: dto.launch.defaultViewport.width ?? 1920,
              height: dto.launch.defaultViewport.height ?? 1080,
            }
          : undefined,
      })

      this.logger.log('Creating new page...')
      page = await instance.browser.newPage()

      if (dto.goto) {
        this.logger.log(`Navigating to URL: ${dto.goto.url}`)
        const response = await page.goto(dto.goto.url, {
          waitUntil: dto.goto.options?.waitUntil ?? ['networkidle0'],
          timeout: dto.goto.options?.timeout ?? 30000,
        })

        if (!response || !response.ok()) {
          throw new Error(
            `Failed to load URL: ${response?.status()} ${response?.statusText()}`,
          )
        }
      }

      if (dto.waitForSelector) {
        this.logger.log(`Waiting for selector: ${dto.waitForSelector.selector}`)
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
        preferCSSPageSize: true,
      }

      if (dto.pdf?.displayHeaderFooter) {
        pdfOptions.displayHeaderFooter = true
        pdfOptions.headerTemplate = dto.pdf.headerTemplate ?? ''
        pdfOptions.footerTemplate = dto.pdf.footerTemplate ?? ''
      }

      this.logger.log('Generating PDF with options:', pdfOptions)
      const pdfBuffer = await page.pdf(pdfOptions)

      // Validate PDF buffer
      if (!pdfBuffer || pdfBuffer.length === 0) {
        throw new Error('Generated PDF buffer is empty')
      }

      // Optional: Save a copy for debugging
      try {
        await fs.writeFile('debug-output.pdf', pdfBuffer)
        this.logger.log('Debug PDF saved to debug-output.pdf')
      } catch (error) {
        this.logger.error('Failed to save debug PDF:', error)
      }

      return Buffer.from(pdfBuffer)
    } catch (error) {
      this.logger.error('PDF generation failed:', error)
      throw new BadRequestException(
        `Failed to generate PDF: ${error.message ?? 'Unknown error occurred'}`,
      )
    } finally {
      try {
        if (page) {
          await page.close()
        }
        if (instance?.browser) {
          await instance.browser.close()
        }
      } catch (error) {
        this.logger.error('Error during cleanup:', error)
      }
    }
  }

  private validateInput(dto: GeneratePdfDto): void {
    if (dto.goto && !dto.goto.url) {
      throw new BadRequestException(
        'URL is required when goto options are provided',
      )
    }

    if (dto.pdf?.scale && (dto.pdf.scale < 0.1 || dto.pdf.scale > 2)) {
      throw new BadRequestException('PDF scale must be between 0.1 and 2')
    }

    // Add more validation as needed
  }
}

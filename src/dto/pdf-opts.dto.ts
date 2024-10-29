import {
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator'
import { Type } from 'class-transformer'
import { PaperFormat, PuppeteerLifeCycleEvent } from 'puppeteer'

export class DefaultViewportDto {
  @IsNumber()
  @IsOptional()
  width?: number

  @IsNumber()
  @IsOptional()
  height?: number
}

export class MarginDto {
  @IsNumber()
  @IsOptional()
  top?: number

  @IsNumber()
  @IsOptional()
  bottom?: number

  @IsNumber()
  @IsOptional()
  left?: number

  @IsNumber()
  @IsOptional()
  right?: number
}

export class PdfOptionsDto {
  @IsOptional()
  @ValidateNested()
  @Type(() => MarginDto)
  margin?: MarginDto

  @IsBoolean()
  @IsOptional()
  printBackground?: boolean

  @IsBoolean()
  @IsOptional()
  displayHeaderFooter?: boolean

  @IsString()
  @IsOptional()
  headerTemplate?: string

  @IsString()
  @IsOptional()
  footerTemplate?: string

  @IsOptional()
  format?: PaperFormat

  @IsNumber()
  @IsOptional()
  scale?: number

  @IsString()
  @IsOptional()
  path?: string

  @IsBoolean()
  @IsOptional()
  landscape?: boolean

  @IsNumber()
  @IsOptional()
  timeout?: number
}

class GotoOptionsOptionsDto {
  @IsString({ each: true })
  @IsOptional()
  waitUntil?: PuppeteerLifeCycleEvent | PuppeteerLifeCycleEvent[]

  @IsNumber()
  @IsOptional()
  timeout?: number
}

export class GotoOptionsDto {
  @IsString()
  @IsNotEmpty()
  url: string

  @IsOptional()
  @ValidateNested()
  @Type(() => GotoOptionsOptionsDto)
  options?: GotoOptionsOptionsDto
}

export class WaitForSelectorDto {
  @IsString()
  @IsNotEmpty()
  selector: string

  @IsOptional()
  @IsObject()
  options?: {
    visible?: boolean
    hidden?: boolean
    timeout?: number
  }
}

export class LaunchOptionsDto {
  @IsOptional()
  @ValidateNested()
  @Type(() => DefaultViewportDto)
  defaultViewport?: DefaultViewportDto

  @IsBoolean()
  @IsOptional()
  headless?: boolean
}

export class GeneratePdfDto {
  @IsOptional()
  @ValidateNested()
  @Type(() => LaunchOptionsDto)
  launch?: LaunchOptionsDto

  @IsOptional()
  @ValidateNested()
  @Type(() => PdfOptionsDto)
  pdf?: PdfOptionsDto

  @IsOptional()
  @ValidateNested()
  @Type(() => GotoOptionsDto)
  goto?: GotoOptionsDto

  @IsOptional()
  @ValidateNested()
  @Type(() => WaitForSelectorDto)
  waitForSelector?: WaitForSelectorDto
}

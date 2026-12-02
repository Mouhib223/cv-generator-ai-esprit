import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common'
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger'
import { CurrentUser } from '../../common/decorators/current-user.decorator.js'
import type { AuthenticatedUser } from '../../common/decorators/current-user.decorator.js'
import {
  BulkSaveCvDto,
  CreateCertificationDto,
  CreateCvDto,
  CreateEducationDto,
  CreateExperienceDto,
  CreateLanguageDto,
  CreateSkillDto,
  ListCvsQueryDto,
  ReorderDto,
  UpdateCertificationDto,
  UpdateCvDto,
  UpdateEducationDto,
  UpdateExperienceDto,
  UpdateLanguageDto,
  UpdateSkillDto,
  UpsertPersonalInfoDto,
} from './dto/cv.dto.js'
import { CvService } from './cv.service.js'

@ApiTags('cvs')
@ApiBearerAuth('access-token')
@Controller('cvs')
export class CvController {
  constructor(private readonly cvService: CvService) {}

  // ── CV CRUD ───────────────────────────────────────────────────────────────

  @Get()
  @ApiOperation({ summary: 'List CVs with pagination, search and sort' })
  @ApiOkResponse({ description: 'Paginated CV list.' })
  async list(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: ListCvsQueryDto,
  ) {
    return this.cvService.listCvs(user.id, query)
  }

  @Post()
  @ApiOperation({ summary: 'Create a new CV' })
  @ApiCreatedResponse({ description: 'CV created.' })
  async create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateCvDto,
  ) {
    return this.cvService.createCv(user.id, dto)
  }

  @Get(':cvId')
  @ApiOperation({ summary: 'Get a CV with all sections' })
  @ApiOkResponse({ description: 'CV detail with sections.' })
  async getOne(
    @CurrentUser() user: AuthenticatedUser,
    @Param('cvId') cvId: string,
  ) {
    return this.cvService.getCv(user.id, cvId)
  }

  @Patch(':cvId')
  @ApiOperation({ summary: 'Update CV metadata (title, template, status, customization)' })
  @ApiOkResponse({ description: 'Updated CV.' })
  async update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('cvId') cvId: string,
    @Body() dto: UpdateCvDto,
  ) {
    return this.cvService.updateCv(user.id, cvId, dto)
  }

  @Delete(':cvId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a CV (cascade)' })
  @ApiNoContentResponse({ description: 'CV deleted.' })
  async delete(
    @CurrentUser() user: AuthenticatedUser,
    @Param('cvId') cvId: string,
  ) {
    await this.cvService.deleteCv(user.id, cvId)
  }

  @Post(':cvId/duplicate')
  @ApiOperation({ summary: 'Duplicate a CV' })
  @ApiCreatedResponse({ description: 'Duplicated CV.' })
  async duplicate(
    @CurrentUser() user: AuthenticatedUser,
    @Param('cvId') cvId: string,
  ) {
    return this.cvService.duplicateCv(user.id, cvId)
  }

  @Post(':cvId/bulk-save')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Autosave the whole CV in one transaction' })
  @ApiOkResponse({ description: 'CV saved.' })
  async bulkSave(
    @CurrentUser() user: AuthenticatedUser,
    @Param('cvId') cvId: string,
    @Body() dto: BulkSaveCvDto,
  ) {
    return this.cvService.bulkSave(user.id, cvId, dto)
  }

  // ── Personal info ─────────────────────────────────────────────────────────

  @Post(':cvId/personal-info')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Upsert personal information' })
  @ApiOkResponse({ description: 'Personal info saved.' })
  async upsertPersonalInfo(
    @CurrentUser() user: AuthenticatedUser,
    @Param('cvId') cvId: string,
    @Body() dto: UpsertPersonalInfoDto,
  ) {
    return this.cvService.upsertPersonalInfo(user.id, cvId, dto)
  }

  // ── Experiences ───────────────────────────────────────────────────────────

  @Post(':cvId/experiences')
  @ApiOperation({ summary: 'Add an experience' })
  @ApiCreatedResponse({ description: 'Experience added.' })
  async addExperience(
    @CurrentUser() user: AuthenticatedUser,
    @Param('cvId') cvId: string,
    @Body() dto: CreateExperienceDto,
  ) {
    return this.cvService.createExperience(user.id, cvId, dto)
  }

  @Patch(':cvId/experiences/:expId')
  @ApiOperation({ summary: 'Update an experience' })
  @ApiOkResponse({ description: 'Experience updated.' })
  async updateExperience(
    @CurrentUser() user: AuthenticatedUser,
    @Param('cvId') cvId: string,
    @Param('expId') expId: string,
    @Body() dto: UpdateExperienceDto,
  ) {
    return this.cvService.updateExperience(user.id, cvId, expId, dto)
  }

  @Delete(':cvId/experiences/:expId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete an experience' })
  @ApiNoContentResponse({ description: 'Experience deleted.' })
  async deleteExperience(
    @CurrentUser() user: AuthenticatedUser,
    @Param('cvId') cvId: string,
    @Param('expId') expId: string,
  ) {
    await this.cvService.deleteExperience(user.id, cvId, expId)
  }

  @Post(':cvId/experiences/reorder')
  @ApiOperation({ summary: 'Reorder experiences' })
  @ApiOkResponse({ description: 'Reordered.' })
  async reorderExperiences(
    @CurrentUser() user: AuthenticatedUser,
    @Param('cvId') cvId: string,
    @Body() dto: ReorderDto,
  ) {
    await this.cvService.reorderExperiences(user.id, cvId, dto)
    return { ok: true }
  }

  // ── Educations ────────────────────────────────────────────────────────────

  @Post(':cvId/educations')
  @ApiOperation({ summary: 'Add education' })
  async addEducation(
    @CurrentUser() user: AuthenticatedUser,
    @Param('cvId') cvId: string,
    @Body() dto: CreateEducationDto,
  ) {
    return this.cvService.createEducation(user.id, cvId, dto)
  }

  @Patch(':cvId/educations/:eduId')
  @ApiOperation({ summary: 'Update education' })
  async updateEducation(
    @CurrentUser() user: AuthenticatedUser,
    @Param('cvId') cvId: string,
    @Param('eduId') eduId: string,
    @Body() dto: UpdateEducationDto,
  ) {
    return this.cvService.updateEducation(user.id, cvId, eduId, dto)
  }

  @Delete(':cvId/educations/:eduId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete education' })
  async deleteEducation(
    @CurrentUser() user: AuthenticatedUser,
    @Param('cvId') cvId: string,
    @Param('eduId') eduId: string,
  ) {
    await this.cvService.deleteEducation(user.id, cvId, eduId)
  }

  @Post(':cvId/educations/reorder')
  @ApiOperation({ summary: 'Reorder educations' })
  async reorderEducations(
    @CurrentUser() user: AuthenticatedUser,
    @Param('cvId') cvId: string,
    @Body() dto: ReorderDto,
  ) {
    await this.cvService.reorderEducations(user.id, cvId, dto)
    return { ok: true }
  }

  // ── Skills ────────────────────────────────────────────────────────────────

  @Post(':cvId/skills')
  @ApiOperation({ summary: 'Add a skill' })
  async addSkill(
    @CurrentUser() user: AuthenticatedUser,
    @Param('cvId') cvId: string,
    @Body() dto: CreateSkillDto,
  ) {
    return this.cvService.createSkill(user.id, cvId, dto)
  }

  @Patch(':cvId/skills/:skillId')
  @ApiOperation({ summary: 'Update a skill' })
  async updateSkill(
    @CurrentUser() user: AuthenticatedUser,
    @Param('cvId') cvId: string,
    @Param('skillId') skillId: string,
    @Body() dto: UpdateSkillDto,
  ) {
    return this.cvService.updateSkill(user.id, cvId, skillId, dto)
  }

  @Delete(':cvId/skills/:skillId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a skill' })
  async deleteSkill(
    @CurrentUser() user: AuthenticatedUser,
    @Param('cvId') cvId: string,
    @Param('skillId') skillId: string,
  ) {
    await this.cvService.deleteSkill(user.id, cvId, skillId)
  }

  @Post(':cvId/skills/reorder')
  @ApiOperation({ summary: 'Reorder skills' })
  async reorderSkills(
    @CurrentUser() user: AuthenticatedUser,
    @Param('cvId') cvId: string,
    @Body() dto: ReorderDto,
  ) {
    await this.cvService.reorderSkills(user.id, cvId, dto)
    return { ok: true }
  }

  // ── Languages ─────────────────────────────────────────────────────────────

  @Post(':cvId/languages')
  @ApiOperation({ summary: 'Add a language' })
  async addLanguage(
    @CurrentUser() user: AuthenticatedUser,
    @Param('cvId') cvId: string,
    @Body() dto: CreateLanguageDto,
  ) {
    return this.cvService.createLanguage(user.id, cvId, dto)
  }

  @Patch(':cvId/languages/:langId')
  @ApiOperation({ summary: 'Update a language' })
  async updateLanguage(
    @CurrentUser() user: AuthenticatedUser,
    @Param('cvId') cvId: string,
    @Param('langId') langId: string,
    @Body() dto: UpdateLanguageDto,
  ) {
    return this.cvService.updateLanguage(user.id, cvId, langId, dto)
  }

  @Delete(':cvId/languages/:langId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a language' })
  async deleteLanguage(
    @CurrentUser() user: AuthenticatedUser,
    @Param('cvId') cvId: string,
    @Param('langId') langId: string,
  ) {
    await this.cvService.deleteLanguage(user.id, cvId, langId)
  }

  // ── Certifications ────────────────────────────────────────────────────────

  @Post(':cvId/certifications')
  @ApiOperation({ summary: 'Add a certification' })
  async addCertification(
    @CurrentUser() user: AuthenticatedUser,
    @Param('cvId') cvId: string,
    @Body() dto: CreateCertificationDto,
  ) {
    return this.cvService.createCertification(user.id, cvId, dto)
  }

  @Patch(':cvId/certifications/:certId')
  @ApiOperation({ summary: 'Update a certification' })
  async updateCertification(
    @CurrentUser() user: AuthenticatedUser,
    @Param('cvId') cvId: string,
    @Param('certId') certId: string,
    @Body() dto: UpdateCertificationDto,
  ) {
    return this.cvService.updateCertification(user.id, cvId, certId, dto)
  }

  @Delete(':cvId/certifications/:certId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a certification' })
  async deleteCertification(
    @CurrentUser() user: AuthenticatedUser,
    @Param('cvId') cvId: string,
    @Param('certId') certId: string,
  ) {
    await this.cvService.deleteCertification(user.id, cvId, certId)
  }
}

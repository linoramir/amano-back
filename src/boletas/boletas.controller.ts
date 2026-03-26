import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { BoletasService } from './boletas.service';
import { CreateBoletaDto } from './dto/create-boleta.dto';
import { ListBoletasDto } from './dto/list-boletas.dto';

@Controller('boletas')
@UseGuards(JwtAuthGuard)
export class BoletasController {
  constructor(private readonly boletasService: BoletasService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@CurrentUser('userId') userId: string, @Body() dto: CreateBoletaDto) {
    return this.boletasService.create(userId, dto);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  findAll(
    @CurrentUser('userId') userId: string,
    @Query() query: ListBoletasDto,
  ) {
    return this.boletasService.findAll(userId, query);
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  findById(@CurrentUser('userId') userId: string, @Param('id') id: string) {
    return this.boletasService.findById(userId, id);
  }

  @Patch(':id/cobrar')
  @HttpCode(HttpStatus.OK)
  markAsPaid(@CurrentUser('userId') userId: string, @Param('id') id: string) {
    return this.boletasService.markAsPaid(userId, id);
  }
}

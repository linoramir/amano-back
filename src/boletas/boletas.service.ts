import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PaymentMode, Prisma, ReceiptStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateBoletaDto } from './dto/create-boleta.dto';
import { ListBoletasDto } from './dto/list-boletas.dto';

@Injectable()
export class BoletasService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateBoletaDto) {
    if (!dto.lineItems?.length) {
      throw new BadRequestException(
        'La boleta debe incluir al menos un producto',
      );
    }

    if (dto.paymentMode === PaymentMode.ON_CREDIT) {
      if (!dto.dueDate) {
        throw new BadRequestException(
          'La fecha de vencimiento es obligatoria para boletas fiadas',
        );
      }
      const dueDate = new Date(dto.dueDate);
      if (Number.isNaN(dueDate.getTime()) || dueDate <= new Date()) {
        throw new BadRequestException(
          'La fecha de vencimiento debe ser posterior a hoy',
        );
      }
    }

    const totalAmount = this.roundMoney(
      dto.lineItems.reduce(
        (sum, item) => sum + item.quantity * item.unitPrice,
        0,
      ),
    );
    const initialStatus = ReceiptStatus.PENDING;

    const created = await this.prisma.$transaction(async (tx) => {
      const existingCustomer = await tx.customer.findUnique({
        where: {
          userId_documentNumber: {
            userId,
            documentNumber: dto.documentNumber.trim(),
          },
        },
      });

      const customer =
        existingCustomer ??
        (await tx.customer.create({
          data: {
            userId,
            name: dto.customerName.trim(),
            documentNumber: dto.documentNumber.trim(),
          },
        }));

      const receipt = await tx.receipt.create({
        data: {
          userId,
          customerId: customer.id,
          lineItems: dto.lineItems as unknown as Prisma.InputJsonValue,
          totalAmount,
          outstandingBalance: totalAmount,
          status: initialStatus,
          paymentMode: dto.paymentMode,
          dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
        },
        include: {
          customer: true,
        },
      });

      await tx.receiptStatusLog.create({
        data: {
          receiptId: receipt.id,
          previousStatus: null,
          newStatus: initialStatus,
        },
      });

      return receipt;
    });

    return {
      message: 'Boleta creada correctamente',
      boleta: created,
    };
  }

  async findById(userId: string, receiptId: string) {
    const boleta = await this.prisma.receipt.findFirst({
      where: { id: receiptId, userId },
      include: {
        customer: true,
        payments: { orderBy: { createdAt: 'desc' } },
        statusLogs: { orderBy: { changedAt: 'desc' } },
      },
    });

    if (!boleta) {
      throw new NotFoundException('Boleta no encontrada');
    }

    return boleta;
  }

  async findAll(userId: string, query: ListBoletasDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    const [total, items] = await this.prisma.$transaction([
      this.prisma.receipt.count({ where: { userId } }),
      this.prisma.receipt.findMany({
        where: { userId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { customer: true },
      }),
    ]);

    return {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      items,
    };
  }

  async markAsPaid(userId: string, receiptId: string) {
    const updated = await this.prisma.$transaction(async (tx) => {
      const receipt = await tx.receipt.findFirst({
        where: { id: receiptId, userId },
        select: { id: true, status: true },
      });

      if (!receipt) {
        throw new NotFoundException('Boleta no encontrada');
      }
      if (receipt.status === ReceiptStatus.SETTLED) {
        throw new BadRequestException('La boleta ya está cobrada');
      }

      const settledAt = new Date();
      const boleta = await tx.receipt.update({
        where: { id: receipt.id },
        data: {
          status: ReceiptStatus.SETTLED,
          outstandingBalance: 0,
          settledAt,
        },
      });

      await tx.receiptStatusLog.create({
        data: {
          receiptId: receipt.id,
          previousStatus: receipt.status,
          newStatus: ReceiptStatus.SETTLED,
          changedAt: settledAt,
        },
      });

      return boleta;
    });

    return {
      message: 'Boleta marcada como cobrada',
      boleta: updated,
    };
  }

  private roundMoney(amount: number): number {
    return Math.round((amount + Number.EPSILON) * 100) / 100;
  }
}

import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { MinioService } from './minio.service';
import { DocType } from '@prisma/client';

@Injectable()
export class DocService {
  constructor(
    private prisma: PrismaService,
    private minio: MinioService,
  ) {}

  async upload(userId: string, employeeId: string, title: string, type: DocType, file: Express.Multer.File) {
    const fileName = `${Date.now()}-${file.originalname}`;
    const bucketPath = await this.minio.uploadFile(fileName, file.buffer, file.mimetype);

    return this.prisma.document.create({
      data: {
        title,
        type,
        bucketPath,
        employeeId,
        creatorId: userId,
        status: 'PENDING',
      },
    });
  }

  async findAll(filters: { employeeId?: string; type?: DocType; status?: any }) {
    return this.prisma.document.findMany({
      where: filters,
      include: { employee: true, creator: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const doc = await this.prisma.document.findUnique({
      where: { id },
      include: { employee: true },
    });
    if (doc) {
      const url = await this.minio.getPresignedUrl(doc.bucketPath.split('/')[1]);
      return { ...doc, downloadUrl: url };
    }
    return null;
  }
}

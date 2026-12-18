import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { PaginationArgs } from '../common/dto/args/pagination.args.js';
import { normalizeSearchRegex } from '../common/helpers/normalize-search-regex.js';
import { Storativa } from './entities/storativa.entity.js';
import {
  CreateStorativaInput,
  UpdateStorativaInput,
  PaginatedStorativasResponse,
  StorativaFilterArgs,
} from './dto/index.js';

@Injectable()
export class StorativasService {
  constructor(
    @InjectModel(Storativa.name)
    private storativaModel: Model<Storativa>,
  ) {}

  idNotFound(id: string) {
    return new NotFoundException(`Storativa with id: ${id} not found`);
  }

  async create(
    ownerId: string,
    createStorativaInput: CreateStorativaInput,
  ): Promise<Storativa> {
    return this.storativaModel.create({
      ...createStorativaInput,
      ownerId,
    });
  }

  async findAllByOwner(
    ownerId: string,
    { page, limit }: PaginationArgs,
    { title }: StorativaFilterArgs,
  ): Promise<PaginatedStorativasResponse> {
    const searchTitle = normalizeSearchRegex(title ?? '');

    const filter = {
      ownerId,
      ...(searchTitle && {
        title: { $regex: searchTitle, $options: 'i' },
      }),
    };

    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      this.storativaModel
        .find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),

      this.storativaModel.countDocuments(filter).exec(),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      items,
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1 && totalPages > 0,
    };
  }

  async findOneByOwner(ownerId: string, id: string): Promise<Storativa> {
    const storativa = await this.storativaModel
      .findOne({ _id: id, ownerId })
      .exec();

    if (!storativa) throw this.idNotFound(id);

    return storativa;
  }

  async update(
    ownerId: string,
    { id, ...changes }: UpdateStorativaInput,
  ): Promise<Storativa> {
    if (!Object.values(changes).some((value) => value !== undefined)) {
      throw new BadRequestException('Provide at least one field to update');
    }

    const storativa = await this.storativaModel
      .findOneAndUpdate(
        { _id: id, ownerId },
        { $set: changes },
        {
          returnDocument: 'after',
          runValidators: true,
        },
      )
      .exec();

    if (!storativa) throw this.idNotFound(id);

    return storativa;
  }

  async remove(ownerId: string, id: string): Promise<Storativa> {
    const storativa = await this.storativaModel
      .findOneAndDelete({ _id: id, ownerId })
      .exec();

    if (!storativa) throw this.idNotFound(id);

    return storativa;
  }
}

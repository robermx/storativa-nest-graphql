import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Storativa } from './entities/storativa.entity.js';
import { CreateStorativaInput, UpdateStorativaInput } from './dto/index.js';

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

  async findAll(ownerId: string): Promise<Storativa[]> {
    return this.storativaModel
      .find({ ownerId })
      .sort({ createdAt: -1, _id: -1 })
      .exec();
  }

  async findOne(ownerId: string, id: string): Promise<Storativa> {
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

export class PaginationResponseDto<T> {
  constructor(
    public readonly data: T[],
    public readonly meta: {
      readonly total: number;
      readonly page: number;
      readonly limit: number;
      readonly totalPages: number;
      readonly hasNextPage: boolean;
      readonly hasPreviousPage: boolean;
    },
  ) {}

  static create<T>(
    data: T[],
    total: number,
    page: number,
    limit: number,
  ): PaginationResponseDto<T> {
    const totalPages = Math.ceil(total / limit);

    return new PaginationResponseDto(data, {
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    });
  }
}

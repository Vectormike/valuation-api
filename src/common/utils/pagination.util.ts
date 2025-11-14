import { PaginationQueryDto } from '../dto/pagination-query.dto';
import { PaginatedResponseDto } from '../dto/paginated-response.dto';

export class PaginationUtil {
  static createPaginatedResponse<T>(
    data: T[],
    total: number,
    paginationQuery: PaginationQueryDto,
  ): PaginatedResponseDto<T> {
    return new PaginatedResponseDto(
      data,
      total,
      paginationQuery.page,
      paginationQuery.limit,
    );
  }

  static getPaginationOptions(paginationQuery: PaginationQueryDto) {
    return {
      skip: paginationQuery.skip,
      take: paginationQuery.take,
    };
  }

  static parseQuery(page?: number | string, limit?: number | string): PaginationQueryDto {
    const pagination = new PaginationQueryDto();

    const pageNum = typeof page === 'string' ? parseInt(page, 10) : page;
    const limitNum = typeof limit === 'string' ? parseInt(limit, 10) : limit;

    pagination.page = pageNum && pageNum > 0 ? pageNum : 1;
    pagination.limit = limitNum && limitNum > 0 && limitNum <= 100 ? limitNum : 10;
    return pagination;
  }
}


import type { Request } from 'express';
import { HttpResponse, type ControllerResponse } from '../../utils/HttpResponse.js';
import { getDashboardSchema, type DashboardDto } from './dashboard.model.js';
import type { DashboardService } from './dashboard.service.js';

export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  async getDashboard(req: Request): Promise<ControllerResponse<DashboardDto>> {
    const { period } = getDashboardSchema.parse(req.query);
    return HttpResponse.ok(await this.dashboardService.getDashboard(period));
  }
}

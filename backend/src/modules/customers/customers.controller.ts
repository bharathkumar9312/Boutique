import { Request, Response } from 'express';
import * as customersService from './customers.service';

export async function list(req: Request, res: Response) {
  const result = await customersService.listCustomers(req.query);
  res.json({ success: true, data: result.items, meta: result.meta });
}

export async function getById(req: Request, res: Response) {
  const data = await customersService.getCustomerDetails(String(req.params.id));
  res.json({ success: true, data });
}

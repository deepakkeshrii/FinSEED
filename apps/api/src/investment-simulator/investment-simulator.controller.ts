import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { CurrentUser } from "@nestjs/authentication";
import { compoundingProjection, dividendProjection, downturnStressScenario } from "@finseed/financial-calc";
import {
  PROJECTION_DISCLAIMER,
  compoundingProjectionRequestSchema,
  contributeToPortfolioSchema,
  createInvestmentPortfolioSchema,
  dividendProjectionRequestSchema,
  downturnStressRequestSchema,
  setInvestmentAllocationsSchema,
  type CompoundingProjectionRequest,
  type ContributeToPortfolioInput,
  type CreateInvestmentPortfolioInput,
  type DividendProjectionRequest,
  type DownturnStressRequest,
  type SetInvestmentAllocationsInput,
} from "@finseed/shared-types";
import { InvestmentSimulatorService } from "./investment-simulator.service.js";

@Controller("investment-simulator")
export class InvestmentSimulatorController {
  constructor(private readonly investment: InvestmentSimulatorService) {}

  @Get("portfolios")
  listPortfolios(@CurrentUser("id") userId: string) {
    return this.investment.listPortfolios(userId);
  }

  @Post("portfolios")
  createPortfolio(
    @CurrentUser("id") userId: string,
    @Body({ schema: createInvestmentPortfolioSchema }) body: CreateInvestmentPortfolioInput,
  ) {
    return this.investment.createPortfolio(userId, body.name);
  }

  @Post("portfolios/:portfolioId/allocations")
  setAllocations(
    @CurrentUser("id") userId: string,
    @Param("portfolioId") portfolioId: string,
    @Body({ schema: setInvestmentAllocationsSchema }) body: SetInvestmentAllocationsInput,
  ) {
    return this.investment.setAllocations(userId, portfolioId, body);
  }

  @Post("portfolios/:portfolioId/contributions")
  contribute(
    @CurrentUser("id") userId: string,
    @Param("portfolioId") portfolioId: string,
    @Body({ schema: contributeToPortfolioSchema }) body: ContributeToPortfolioInput,
  ) {
    return this.investment.contribute(userId, portfolioId, body.amount);
  }

  @Post("projections/compounding")
  projectCompounding(@Body({ schema: compoundingProjectionRequestSchema }) body: CompoundingProjectionRequest) {
    const points = compoundingProjection(
      body.principal.toString(),
      body.monthlyContribution.toString(),
      body.annualRatePercent.toString(),
      body.years,
    );
    return { points, disclaimer: PROJECTION_DISCLAIMER };
  }

  @Post("projections/dividend")
  projectDividend(@Body({ schema: dividendProjectionRequestSchema }) body: DividendProjectionRequest) {
    const points = dividendProjection(
      body.principal.toString(),
      body.annualDividendYieldPercent.toString(),
      body.years,
      body.reinvest,
    );
    return { points, disclaimer: PROJECTION_DISCLAIMER };
  }

  @Post("projections/downturn")
  projectDownturn(@Body({ schema: downturnStressRequestSchema }) body: DownturnStressRequest) {
    const scenario = downturnStressScenario(body.currentValue.toString(), body.drawdownPercent.toString());
    return { ...scenario, disclaimer: PROJECTION_DISCLAIMER };
  }
}

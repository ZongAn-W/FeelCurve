import { Res, Body, Controller, Get, Header, Param, Post, Put, Query, Req, UseGuards } from "@nestjs/common";
import { CatalogService } from "./catalog.service";
import { ReviewsService } from "./reviews.service";
import { AdminGuard } from "../admin/admin.guard";
type Actor = { userId: string };

@Controller("admin")
@UseGuards(AdminGuard)
export class CatalogController {
  constructor(
    private catalog: CatalogService,
    private ratings: ReviewsService,
  ) {}
  @Get("catalog") list() {
    return this.catalog.list();
  }
  @Get("catalog/:slug") get(@Param("slug") slug: string) {
    return this.catalog.get(slug);
  }
  @Put("catalog") save(@Req() req: Actor, @Body() body: unknown) {
    return this.catalog.save(req.userId, body);
  }
  @Post("catalog/versions") update(@Req() req: Actor, @Body() body: unknown) {
    return this.catalog.change(req.userId, body);
  }
  @Post("catalog/:slug/package") upload(
    @Req() req: Actor,
    @Param("slug") slug: string,
    @Body() body: unknown,
  ) {
    return this.catalog.upload(req.userId, slug, body);
  }
  @Get("catalog/:slug/package/:id") artifact(@Param("slug") slug: string, @Param("id") id: string) {
    return this.catalog.artifact(slug, id, true);
  }
  @Get("featured") featured() {
    return this.catalog.featured();
  }
  @Put("featured") setFeatured(@Req() req: Actor, @Body() body: unknown) {
    return this.catalog.setFeatured(req.userId, body);
  }
  @Get("ratings") async listRatings() {
    return (await this.catalog.list()).items;
  }
  @Put("ratings") rate(@Req() req: Actor, @Body() body: unknown) {
    return this.ratings.save(req.userId, body);
  }
  @Post("ratings/import") import(@Req() req: Actor, @Body() body: unknown) {
    return this.ratings.import(req.userId, body);
  }
  @Get("ratings/batches") batches() {
    return this.ratings.batches();
  }
  @Post("ratings/undo/:batch") undo(@Req() req: Actor, @Param("batch") batch: string) {
    return this.ratings.undo(req.userId, batch);
  }
  @Post("ratings/export")
  @Header("Content-Type", "text/markdown; charset=utf-8")
  @Header("Content-Disposition", 'attachment; filename="feelcurve-ratings.md"')
  export(@Body() body: unknown) {
    return this.ratings.export(body);
  }
}

@Controller("effects/catalog")
export class PublicCatalogController {
  constructor(private catalog: CatalogService) {}
  @Get()
  @Header("Cache-Control", "no-store")
  async data(@Req() req: import("express").Request, @Res() res: import("express").Response) {
    const { body, etag } = await this.catalog.publicResponse();
    res.setHeader("ETag", etag);
    if (req.headers["if-none-match"] === etag) return res.status(304).end();
    return res.type("json").send(body);
  }
  @Get(":slug/package/:id")
  @Header("Cache-Control", "no-store")
  @Header("X-Content-Type-Options", "nosniff")
  artifact(@Param("slug") slug: string, @Param("id") id: string, @Query("part") part?: string) {
    return this.catalog.artifact(slug, id, false, part);
  }
}

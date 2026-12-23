from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from ...core.database import get_db
from ...core.deps import get_current_admin
from ...core.media import delete_unused_images
from ...models.blog import Blog
from ...schemas.blog import BlogBase, BlogCreate, BlogUpdate, BlogOut

router = APIRouter()


@router.get("/", response_model=List[BlogOut])
def get_blogs(db: Session = Depends(get_db)):
    return db.query(Blog).filter(Blog.published == 1).order_by(Blog.date.desc()).all()


@router.get("/all", response_model=List[BlogOut])
def get_all_blogs(db: Session = Depends(get_db), _: str = Depends(get_current_admin)):
    return db.query(Blog).order_by(Blog.date.desc()).all()


@router.get("/{slug}", response_model=BlogOut)
def get_blog(slug: str, db: Session = Depends(get_db)):
    blog = db.query(Blog).filter(Blog.slug == slug, Blog.published == 1).first()
    if not blog:
        raise HTTPException(status_code=404, detail="Blog not found")
    return blog


def _normalize_blog_payload(blog: BlogBase) -> dict:
    data = blog.model_dump()
    data["title"] = data["title"].strip()
    data["slug"] = data["slug"].strip().lower()
    data["author"] = (data.get("author") or "Rohan Mane").strip()
    data["featured_image"] = (data.get("featured_image") or "").strip() or None
    data["excerpt"] = (data.get("excerpt") or "").strip() or None
    data["tags"] = (data.get("tags") or "").strip() or None
    return data


@router.post("/", response_model=BlogOut)
def create_blog(
    blog: BlogCreate,
    db: Session = Depends(get_db),
    _: str = Depends(get_current_admin)
):
    data = _normalize_blog_payload(blog)
    existing = db.query(Blog).filter(Blog.slug == data["slug"]).first()
    if existing:
        raise HTTPException(status_code=400, detail="Slug already exists")
    db_blog = Blog(**data)
    db.add(db_blog)
    db.commit()
    db.refresh(db_blog)
    return db_blog


@router.put("/{blog_id}", response_model=BlogOut)
def update_blog(
    blog_id: int,
    blog: BlogUpdate,
    db: Session = Depends(get_db),
    _: str = Depends(get_current_admin)
):
    db_blog = db.query(Blog).filter(Blog.id == blog_id).first()
    if not db_blog:
        raise HTTPException(status_code=404, detail="Blog not found")
    data = _normalize_blog_payload(blog)
    slug_conflict = (
        db.query(Blog)
        .filter(Blog.slug == data["slug"], Blog.id != blog_id)
        .first()
    )
    if slug_conflict:
        raise HTTPException(status_code=400, detail="Slug already exists")
    old_image = getattr(db_blog, "featured_image", None)
    for key, value in data.items():
        setattr(db_blog, key, value)
    db.commit()
    db.refresh(db_blog)
    delete_unused_images(db, [old_image])
    return db_blog


@router.delete("/{blog_id}")
def delete_blog(
    blog_id: int,
    db: Session = Depends(get_db),
    _: str = Depends(get_current_admin)
):
    db_blog = db.query(Blog).filter(Blog.id == blog_id).first()
    if not db_blog:
        raise HTTPException(status_code=404, detail="Blog not found")
    old_image = getattr(db_blog, "featured_image", None)
    db.delete(db_blog)
    db.commit()
    delete_unused_images(db, [old_image])
    return {"message": "Blog deleted successfully"}

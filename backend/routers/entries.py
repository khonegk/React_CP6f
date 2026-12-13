from fastapi import APIRouter, Depends, HTTPException
from models.entry import Entry, EntryCreate, EntryOut, EntryUpdate
from security import get_current_user

router = APIRouter(prefix="/entries", tags=["entries"], dependencies=[Depends(get_current_user)])
entries = []

@router.get("/", response_model=list[EntryOut])
def get_entries():
    return entries

@router.post("/", response_model=EntryOut)
def create_entry(entry_data: EntryCreate):
    new_id = max((entry.id for entry in entries), default=0) + 1
    new_entry = Entry(id=new_id, **entry_data.model_dump())
    entries.append(new_entry)
    return new_entry

@router.get("/{entry_id}", response_model=EntryOut)
def get_entry(entry_id: int):
    for entry in entries:
        if entry.id == entry_id:
            return entry
    raise HTTPException(status_code=404, detail="Запись не найдена")

@router.patch("/{entry_id}", response_model=EntryOut)
def update_entry(entry_id: int, entry_data: EntryUpdate):
    for entry in entries:
        if entry.id == entry_id:
            for field, value in entry_data.model_dump(exclude_unset=True).items():
                setattr(entry, field, value)
            return entry
    raise HTTPException(status_code=404, detail="Запись не найдена")

@router.delete("/{entry_id}", status_code=204)
def delete_entry(entry_id: int):
    for entry in entries:
        if entry.id == entry_id:
            entries.remove(entry)
            return
    raise HTTPException(status_code=404, detail="Запись не найдена")
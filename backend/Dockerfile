FROM python:3.12-alpine

WORKDIR /app

COPY ./requirements.txt requirements.txt

RUN pip install --no-cache-dir --upgrade -r requirements.txt

COPY . /app/

CMD ["fastapi", "run", "backend/main.py", "--port", "80"]

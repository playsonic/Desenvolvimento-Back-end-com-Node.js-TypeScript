import { Entity } from './entity.js';

export interface TaskProps {
  ownerId: string;
  title: string;
  description: string | undefined;
  done: boolean;
}


export type TaskPrimitive = {
  id: string;
  ownerId: string;
  title: string;
  description?: string;           
  done: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;      
};



export class Task extends Entity<TaskProps> {
  private constructor(
    props: TaskProps,
    id?: string,
    createdAt?: Date,
    updatedAt?: Date,
    deletedAt?: Date,
  ) {
    super(props, id, createdAt, updatedAt, deletedAt);
  }

  public static create(
    { ownerId, title, description }: { ownerId: string; title: string; description?: string },
    id?: string,
  ) {
    const props: TaskProps = {
  ownerId,
  title,
  description: description ?? '',
  done: false,
};

    return new Task(props, id);
  }

  public static reconstitute(
    { ownerId, title, description, done, createdAt, updatedAt, deletedAt }: TaskPrimitive,
    id: string,
  ) {
    const task = new Task(
      { ownerId, title, description, done },
      id,
      new Date(createdAt),
      new Date(updatedAt),
      deletedAt ? new Date(deletedAt) : undefined,
    );

    return task;
  }

  // getters
  public get id(): string {
    return super.id;
  }

  public get ownerId() {
    return this.props.ownerId;
  }

  public get title() {
    return this.props.title;
  }

  public get description() {
    return this.props.description;
  }

  public get done() {
    return this.props.done;
  }

  // mutators
  public markDone() {
    if (!this.props.done) {
      this.props.done = true;
      this.touch();
    }
  }

  public markUndone() {
    if (this.props.done) {
      this.props.done = false;
      this.touch();
    }
  }

  public updateTitle(title: string, description?: string) {
    if (title !== undefined) this.props.title = title;
    if (description !== undefined) this.props.description = description;
    this.touch();
  }

  public toPrimitives(): TaskPrimitive {
  return {
    id: this.id,
    ownerId: this.props.ownerId,
    title: this.props.title,
    description: this.props.description ?? '',
    done: this.props.done,
    createdAt: (this.createdAt).toISOString(),
    updatedAt: (this.updatedAt).toISOString(),
    deletedAt: this.deletedAt ? this.deletedAt.toISOString() : null,
  };
}

}

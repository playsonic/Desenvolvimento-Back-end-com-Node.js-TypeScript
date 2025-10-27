import { randomUUID } from 'node:crypto';
import { hash } from 'bcrypt';

interface UserProps {
	name: string;
	email: string;
	password: string;
}

export class User {
	private _id: string;
	private props: UserProps;
	private _createdAt: Date;
	private _updatedAt: Date;
	private _deletedAt: Date | undefined;

	private constructor(
		{ email, name, password }: UserProps,
		id?: string,
		createdAt?: Date,
		updatedAt?: Date,
		deletedAt?: Date,
	) {
		this._id = id ?? randomUUID();
		this.props = { email, name, password };
		this._createdAt = createdAt ?? new Date();
		this._updatedAt = updatedAt ?? this._createdAt;
		this._deletedAt = deletedAt;
	}

	public static async create(
		{ name, email, password }: UserProps,
		id?: string,
	): Promise<User> {
		const userProps: UserProps = {
			name,
			email,
			password: await hash(password, 10),
		};

		return new User(userProps, id);
	}

	public static reconstitute(
		props: UserProps,
		id: string,
		createdAt: Date,
		updatedAt: Date,
		deletedAt?: Date,
	) {
		return new User(props, id, createdAt, updatedAt, deletedAt);
	}

	public get id() {
		return this._id;
	}

	public get name() {
		return this.props.name;
	}

	public get email() {
		return this.props.email;
	}

	public get password() {
		return this.props.password;
	}

	public get createdAt() {
		return this._createdAt;
	}

	public get updatedAt() {
		return this._updatedAt;
	}

	public get deletedAt() {
		return this._deletedAt;
	}
}
